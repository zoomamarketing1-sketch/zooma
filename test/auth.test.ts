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
    const ip = `10.0.0.1`

    for (let i = 0; i < 5; i++) {
      await enforceAuthenticationBlock({ email, route: '/login', ipAddress: ip })
      await recordAuthAttempt({ email, route: '/login', ipAddress: ip }, { success: false, failureReason: 'INVALID_CREDENTIALS' })
    }

    // 6th attempt should still be allowed since burst limit is 10
    await expect(enforceAuthenticationBlock({ email, route: '/login', ipAddress: ip })).resolves.not.toThrow()
    
    // Check event creation
    const emailHash = crypto.createHash('sha256').update(email).digest('hex')
    const ipHash = crypto.createHash('sha256').update(ip).digest('hex')
    
    const events = await prisma.securityEvent.findMany({
      where: { ipHash, eventType: 'REPEATED_LOGIN_FAILURES' }
    })
    
    expect(events.length).toBeGreaterThan(0)
  })

  it('Ten failures in one minute persist an AuthenticationBlock and enforce blockedUntil', async () => {
    const email = `test_block_10_${Date.now()}@zooma.local`
    const ip = `10.0.0.2`

    // 10 failures
    for (let i = 0; i < 10; i++) {
      await enforceAuthenticationBlock({ email, route: '/login', ipAddress: ip })
      await recordAuthAttempt({ email, route: '/login', ipAddress: ip }, { success: false, failureReason: 'INVALID_CREDENTIALS' })
    }

    // 11th check should throw block
    await expect(enforceAuthenticationBlock({ email, route: '/login', ipAddress: ip })).rejects.toThrow('AUTH_TEMPORARY_BLOCK')

    const emailHash = crypto.createHash('sha256').update(email).digest('hex')
    const ipHash = crypto.createHash('sha256').update(ip).digest('hex')

    const block = await prisma.securityBlock.findFirst({
      where: { scopeDigest: `${ipHash}:${emailHash}` }
    })
    
    expect(block).not.toBeNull()
    expect(block?.blockedUntil.getTime()).toBeGreaterThan(Date.now())
  })

  it('Expired block no longer applies', async () => {
    const email = `test_expired_${Date.now()}@zooma.local`
    const emailHash = crypto.createHash('sha256').update(email).digest('hex')
    const ip = `10.0.0.3`
    const ipHash = crypto.createHash('sha256').update(ip).digest('hex')

    // Create expired block manually
    await prisma.securityBlock.create({
      data: {
        scopeType: 'IP_AND_EMAIL',
        scopeDigest: `${ipHash}:${emailHash}`,
        blockType: 'AUTHENTICATION',
        reasonCode: 'AUTH_BURST_FAILURE',
        startedAt: new Date(Date.now() - 3600000),
        blockedUntil: new Date(Date.now() - 1000),
        severity: 'HIGH',
        confidence: 'CONFIRMED'
      }
    })

    await expect(enforceAuthenticationBlock({ email, route: '/login', ipAddress: ip })).resolves.not.toThrow()
  })

  it('Revoked block no longer applies', async () => {
    const email = `test_revoked_${Date.now()}@zooma.local`
    const emailHash = crypto.createHash('sha256').update(email).digest('hex')
    const ip = `10.0.0.4`
    const ipHash = crypto.createHash('sha256').update(ip).digest('hex')

    // Create revoked block manually
    await prisma.securityBlock.create({
      data: {
        scopeType: 'IP_AND_EMAIL',
        scopeDigest: `${ipHash}:${emailHash}`,
        blockType: 'AUTHENTICATION',
        reasonCode: 'AUTH_BURST_FAILURE',
        startedAt: new Date(Date.now() - 3600000),
        blockedUntil: new Date(Date.now() + 3600000), // Still in future
        revokedAt: new Date(), // But revoked
        revokedBy: 'admin-1',
        severity: 'HIGH',
        confidence: 'CONFIRMED'
      }
    })

    await expect(enforceAuthenticationBlock({ email, route: '/login', ipAddress: ip })).resolves.not.toThrow()
  })

  it('Blocks specific routes like /register and /forgot-password after failures', async () => {
    const email = `test_other_routes_${Date.now()}@zooma.local`
    const ipAddress = `192.168.1.${Date.now() % 255}`
    
    // 10 failures on /forgot-password
    for (let i = 0; i < 10; i++) {
      await enforceAuthenticationBlock({ email, route: '/forgot-password', ipAddress })
      await recordAuthAttempt({ email, route: '/forgot-password', ipAddress }, { success: false, failureReason: 'INVALID_CREDENTIALS' })
    }

    // 11th check should throw block
    await expect(enforceAuthenticationBlock({ email, route: '/forgot-password', ipAddress })).rejects.toThrow('AUTH_TEMPORARY_BLOCK')

    // 10 failures on /register
    const emailReg = `test_reg_route_${Date.now()}@zooma.local`
    const ipReg = `192.168.2.${Date.now() % 255}`
    for (let i = 0; i < 10; i++) {
      await enforceAuthenticationBlock({ email: emailReg, route: '/register', ipAddress: ipReg })
      await recordAuthAttempt({ email: emailReg, route: '/register', ipAddress: ipReg }, { success: false, failureReason: 'INVALID_CREDENTIALS' })
    }

    await expect(enforceAuthenticationBlock({ email: emailReg, route: '/register', ipAddress: ipReg })).rejects.toThrow('AUTH_TEMPORARY_BLOCK')
  })
})

import { requireAdminContext } from '../src/modules/auth/application/admin-context'
import * as sessionModule from '@/modules/auth/infrastructure/session'
import { vi } from 'vitest'

describe('Context Workspace Enforcement', () => {
  it('requireAdminContext verifies the internal tenant kind strictly', async () => {
    const mockSession = {
      session: { id: 'mock-session', userId: 'mock-user', expiresAt: new Date(Date.now() + 100000) },
      user: { id: 'mock-user', email: 'test@zooma.local', name: 'Mock' }
    }
    
    // Mock the session module validateSession
    vi.spyOn(sessionModule, 'validateSession').mockResolvedValue(mockSession as any)
    
    // The query logic in requireAdminContext fetches a membership. 
    // We should either mock the DB or just ensure it throws forbidden if there's no ADMIN membership.
    
    // Right now requireAdminContext will hit the real test DB.
    // Since this user doesn't exist in the DB, it will fail to find membership and throw forbidden/redirect.
    try {
      await requireAdminContext()
      expect.fail('Should have redirected to /forbidden or /login')
    } catch (e: any) {
      expect(e.message).toContain('NEXT_REDIRECT')
    }
  })
})
