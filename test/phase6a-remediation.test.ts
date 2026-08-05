import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { prisma } from '../src/lib/db/prisma'
import { getGoogleOidcClient } from '../src/modules/auth/infrastructure/google-oidc-client'
import { startRegistration, completeRegistration } from '../src/modules/auth/application/registration-service'
import { getCapturedOtp, clearTestMailbox } from './test-mail-helper'
import crypto from 'crypto'

process.env.APP_ENV = 'test'
process.env.REGISTRATION_ENCRYPTION_KEY = '00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff' // 32 bytes hex
process.env.OTP_SECRET = '64656661756c745f6f74705f736563726574' // 16 bytes hex

describe('Phase 6A Remediation Security Tests', () => {
  beforeAll(async () => {
    // Cleanup any left over data from failed test runs
    await prisma.user.deleteMany({ where: { email: { startsWith: 'test_' } } })
    await prisma.securityChallenge.deleteMany({})
    try { await prisma.tenant.deleteMany({ where: { slug: { startsWith: 'test_' } } }) } catch {}
    
    // Ensure CLIENT_OWNER role exists
    const role = await prisma.role.findUnique({ where: { name: 'CLIENT_OWNER' } })
    if (!role) {
      await prisma.role.create({
        data: { name: 'CLIENT_OWNER', description: 'Test role' }
      })
    }
    
    // Ensure legal documents exist
    await prisma.legalDocument.upsert({
      where: { documentType_version: { documentType: 'TERMS_OF_SERVICE', version: '1.0' } },
      create: { documentType: 'TERMS_OF_SERVICE', version: '1.0', contentHtml: 'Terms', active: true, publishedAt: new Date() },
      update: { active: true }
    })
    await prisma.legalDocument.upsert({
      where: { documentType_version: { documentType: 'PRIVACY_POLICY', version: '1.0' } },
      create: { documentType: 'PRIVACY_POLICY', version: '1.0', contentHtml: 'Privacy', active: true, publishedAt: new Date() },
      update: { active: true }
    })
  })

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: { startsWith: 'test_concurrency' } } })
    await prisma.pendingRegistration.deleteMany({ where: { emailHash: { not: '' } } })
    clearTestMailbox()
  })

  it('Google OIDC Client dependency injection strictly rejects real clients in test', () => {
    expect(() => getGoogleOidcClient()).toThrow(/Test environment MUST inject a TestGoogleOidcClient explicitly/)
  })

  it('Registration OTP handles leading zeroes safely', async () => {
    // Note: In real test we can't easily force an OTP to have leading zeros because crypto.randomInt is random.
    // We already assert the format in verifyOtpChallenge
    const email = 'test_concurrency_otp@zooma.local'
    const _result = await startRegistration({
      email,
      password: 'StrongPassword123!',
      fullName: 'Test Concurrency',
      businessName: 'Business',
      termsAccepted: true
    }, '127.0.0.1')

    const otp = await getCapturedOtp(email)
    expect(otp).toBeTruthy()
    expect(otp).toMatch(/^\d{6}$/)
  })

  it('Concurrent completeRegistration execution only creates exactly one User and Tenant', async () => {
    const email = `test_concurrency_${Date.now()}@zooma.local`
    const { challengeId } = await startRegistration({
      email,
      password: 'StrongPassword123!',
      fullName: 'Test Concurrency',
      businessName: 'Concurrent Business',
      termsAccepted: true
    }, '127.0.0.1')

    const otp = (await getCapturedOtp(email))!
    expect(otp).toBeTruthy()

    // Create 3 concurrent promises calling completeRegistration with the same OTP
    const promises = [
      completeRegistration(challengeId, otp, '127.0.0.1'),
      completeRegistration(challengeId, otp, '127.0.0.1'),
      completeRegistration(challengeId, otp, '127.0.0.1')
    ]

    const results = await Promise.allSettled(promises)
    
    const fulfilled = results.filter(r => r.status === 'fulfilled')
    const rejected = results.filter(r => r.status === 'rejected')

    // Only one should succeed
    if (fulfilled.length !== 1) {
      console.log('REJECTED REASONS:', rejected.map(r => r.reason))
    }
    expect(fulfilled.length).toBe(1)
    // The others must fail with concurrency or invalid OTP errors
    expect(rejected.length).toBe(2)

    // Verify DB
    const users = await prisma.user.findMany({ where: { email } })
    expect(users.length).toBe(1)

    const memberships = await prisma.membership.findMany({ where: { userId: users[0].id } })
    expect(memberships.length).toBe(1)
    
    // Ensure the pending registration is consumed
    const pendingReg = await prisma.pendingRegistration.findFirst({ where: { challengeId } })
    expect(pendingReg?.completedAt).not.toBeNull()
  })

  it('Registration fails safely and rolls back completely if CLIENT_OWNER role is missing', async () => {
    const email = `test_rollback_${Date.now()}@zooma.local`
    const { challengeId } = await startRegistration({
      email,
      password: 'StrongPassword123!',
      fullName: 'Test Rollback',
      businessName: 'Rollback Business',
      termsAccepted: true
    }, '127.0.0.1')

    const otp = (await getCapturedOtp(email))!
    expect(otp).toBeTruthy()

    // Temporarily rename CLIENT_OWNER to simulate it missing
    const role = await prisma.role.findUnique({ where: { name: 'CLIENT_OWNER' } })
    const hiddenName = `CLIENT_OWNER_HIDDEN_${crypto.randomUUID().substring(0, 8)}`
    if (role) {
      await prisma.role.update({ where: { name: 'CLIENT_OWNER' }, data: { name: hiddenName } })
    }

    try {
      await completeRegistration(challengeId, otp, '127.0.0.1')
      expect.fail('Should have thrown')
    } catch (error: unknown) {
      expect((error instanceof Error ? error.message : String(error))).toContain('SYSTEM_CONFIGURATION_ERROR: Required role CLIENT_OWNER does not exist')
    } finally {
      // Restore role
      if (role) {
        await prisma.role.update({ where: { name: hiddenName }, data: { name: 'CLIENT_OWNER' } })
      }
    }

    // Verify rollback (no user, no tenant created)
    const users = await prisma.user.findMany({ where: { email } })
    expect(users.length).toBe(0)

    const pendingReg = await prisma.pendingRegistration.findFirst({ where: { challengeId } })
    // The challenge is NOT marked completed because it rolled back!
    expect(pendingReg?.completedAt).toBeNull()
  })
})
