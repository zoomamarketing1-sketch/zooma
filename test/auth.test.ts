import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import crypto from 'crypto'
import { prisma } from '@/lib/db/prisma'
import { enforceAuthenticationBlock, recordAuthAttempt } from '../src/modules/auth/application/authentication-attempt-service'

process.env.APP_ENV = 'test'

describe('Authentication Block Enforcement', () => {
  beforeAll(async () => {
    await prisma.authenticationAttempt.deleteMany({})
    await prisma.securityBlock.deleteMany({})
    await prisma.securityEvent.deleteMany({})
  })

  afterAll(async () => {
    await prisma.authenticationAttempt.deleteMany({})
    await prisma.securityBlock.deleteMany({})
    await prisma.securityEvent.deleteMany({})
  })

  it('Five failures create a SecurityEvent but do not block immediately', async () => {
    const email = `test_block_${Date.now()}@zooma.local`
    
    // 5 failures
    for (let i = 0; i < 5; i++) {
      await recordAuthAttempt({ email, route: '/login', ipAddress: '127.0.0.1' }, { success: false, failureReason: 'INVALID_CREDENTIALS' })
    }

    // Should not throw block
    await expect(enforceAuthenticationBlock({ email, route: '/login', ipAddress: '127.0.0.1' })).resolves.not.toThrow()

    const _emailHash = crypto.createHash('sha256').update(email).digest('hex')
    
    // Should have created a security event
    const events = await prisma.securityEvent.findMany({
      where: {
        eventType: 'REPEATED_LOGIN_FAILURES',
      }
    })
    expect(events.length).toBeGreaterThanOrEqual(1)
  })

  it('Ten failures in one minute persist an AuthenticationBlock and enforce blockedUntil', async () => {
    const email = `test_block_10_${Date.now()}@zooma.local`
    
    // 10 failures
    for (let i = 0; i < 10; i++) {
      await enforceAuthenticationBlock({ email, route: '/login', ipAddress: '127.0.0.1' })
      await recordAuthAttempt({ email, route: '/login', ipAddress: '127.0.0.1' }, { success: false, failureReason: 'INVALID_CREDENTIALS' })
    }

    // 11th check should throw block
    await expect(enforceAuthenticationBlock({ email, route: '/login', ipAddress: '127.0.0.1' })).rejects.toThrow('AUTH_TEMPORARY_BLOCK')

    const emailHash = crypto.createHash('sha256').update(email).digest('hex')
    
    const block = await prisma.securityBlock.findFirst({
      where: { scopeDigest: `${crypto.createHash('sha256').update('127.0.0.1').digest('hex')}:${emailHash}`, scopeType: 'IP_AND_EMAIL' }
    })
    
    expect(block).toBeTruthy()
    expect(block?.blockedUntil.getTime()).toBeGreaterThan(Date.now())
  })

  it('Expired block no longer applies', async () => {
    const email = `test_expired_${Date.now()}@zooma.local`
    const emailHash = crypto.createHash('sha256').update(email).digest('hex')

    await prisma.securityBlock.create({
      data: {
        id: crypto.randomUUID(),
        scopeType: 'EMAIL_HASH',
        scopeDigest: emailHash,
        severity: 'HIGH',
        reasonCode: 'BRUTE_FORCE',
        blockedUntil: new Date(Date.now() - 1000) // Expired 1 second ago
      }
    })

    await expect(enforceAuthenticationBlock({ email, route: '/login', ipAddress: '127.0.0.1' })).resolves.not.toThrow()
  })

  it('Revoked block no longer applies', async () => {
    const email = `test_revoked_${Date.now()}@zooma.local`
    const emailHash = crypto.createHash('sha256').update(email).digest('hex')

    await prisma.securityBlock.create({
      data: {
        id: crypto.randomUUID(),
        scopeType: 'EMAIL_HASH',
        scopeDigest: emailHash,
        severity: 'HIGH',
        reasonCode: 'BRUTE_FORCE',
        blockedUntil: new Date(Date.now() + 60 * 1000), // Active
        revokedAt: new Date() // Revoked
      }
    })

    await expect(enforceAuthenticationBlock({ email, route: '/login', ipAddress: '127.0.0.1' })).resolves.not.toThrow()
  })

  it('Blocks specific routes like /register and /forgot-password after failures', async () => {
    const email = `test_other_routes_${Date.now()}@zooma.local`
    
    // 10 failures on /forgot-password
    for (let i = 0; i < 10; i++) {
      await enforceAuthenticationBlock({ email, route: '/forgot-password', ipAddress: '127.0.0.1' })
      await recordAuthAttempt({ email, route: '/forgot-password', ipAddress: '127.0.0.1' }, { success: false, failureReason: 'INVALID_CREDENTIALS' })
    }

    // 11th check should throw block
    await expect(enforceAuthenticationBlock({ email, route: '/forgot-password', ipAddress: '127.0.0.1' })).rejects.toThrow('AUTH_TEMPORARY_BLOCK')

    // 10 failures on /register
    const emailReg = `test_reg_route_${Date.now()}@zooma.local`
    for (let i = 0; i < 10; i++) {
      await enforceAuthenticationBlock({ email: emailReg, route: '/register', ipAddress: '127.0.0.1' })
      await recordAuthAttempt({ email: emailReg, route: '/register', ipAddress: '127.0.0.1' }, { success: false, failureReason: 'INVALID_CREDENTIALS' })
    }

    await expect(enforceAuthenticationBlock({ email: emailReg, route: '/register', ipAddress: '127.0.0.1' })).rejects.toThrow('AUTH_TEMPORARY_BLOCK')
  })
})
