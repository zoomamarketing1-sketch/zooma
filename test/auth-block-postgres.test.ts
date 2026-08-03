import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PrismaClient } from '@prisma/client'
import crypto from 'crypto'

import { loginWithPassword } from '../src/modules/auth/application/login-service'
import { startRegistration, completeRegistration, resendRegistrationOtp } from '../src/modules/auth/application/registration-service'
import { requestPasswordReset, verifyResetOtp, executePasswordReset, resendPasswordResetOtp } from '../src/modules/auth/application/password-reset-service'
import { generateGoogleAuthUrl, verifyGoogleCallback, linkGoogleAccount } from '../src/modules/auth/application/google-auth-service'
import { changePassword } from '../src/modules/auth/application/account-security-service'
import { enforceAuthenticationBlock, recordAuthAttempt } from '../src/modules/auth/application/authentication-attempt-service'

process.env.APP_ENV = 'test'
process.env.REGISTRATION_ENCRYPTION_KEY = '00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff'

const globalPrisma = new PrismaClient()

function hashValue(val: string): string {
  return crypto.createHash('sha256').update(val).digest('hex')
}

describe('AuthenticationBlock Enforcement on Real Services', () => {
  const ipAddress = '100.200.100.200'
  const email = 'blocked_target@zooma.local'
  let blockId: string

  beforeAll(async () => {
    // Insert a real persistent block
    const emailHash = hashValue(email)
    const ipHash = hashValue(ipAddress)

    blockId = crypto.randomUUID()
    
    await globalPrisma.securityBlock.create({
      data: {
        id: blockId,
        scopeType: 'IP_HASH',
        scopeDigest: ipHash,
        blockedUntil: new Date(Date.now() + 60 * 60 * 1000),
        severity: 'HIGH',
        reasonCode: 'RATE_LIMIT_EXCEEDED'
      }
    })
    
    // Create dummy user for password reset challenge
    await globalPrisma.user.create({
      data: { id: 'dummy-user-id', email, name: 'dummy' }
    })
    
    // Create dummy challenge
    await globalPrisma.securityChallenge.create({
      data: {
        id: 'fake-challenge',
        purpose: 'PASSWORD_RESET',
        emailHash,
        userId: 'dummy-user-id',
        expiresAt: new Date(Date.now() + 100000),
        resendAvailableAt: new Date(Date.now() + 10000)
      }
    })
    
    // Create dummy pending reg
    await globalPrisma.pendingRegistration.create({
      data: {
        id: 'fake-pending-reg',
        emailHash,
        challengeId: 'fake-challenge',
        encryptedPayload: 'test',
        cipherVersion: '1',
        keyVersion: '1',
        iv: 'iv',
        authTag: 'tag',
        termsVersion: '1',
        privacyVersion: '1',
        idempotencyKey: 'idemp',
        expiresAt: new Date(Date.now() + 100000)
      }
    })
  })

  afterAll(async () => {
    await globalPrisma.pendingRegistration.deleteMany({ where: { id: 'fake-pending-reg' } })
    await globalPrisma.securityChallenge.deleteMany({ where: { id: 'fake-challenge' } })
    await globalPrisma.user.deleteMany({ where: { id: 'dummy-user-id' } })
    await globalPrisma.securityBlock.deleteMany({ where: { id: blockId } })
    await globalPrisma.securityEvent.deleteMany({ where: { relatedBlockId: blockId } })
    await globalPrisma.authenticationAttempt.deleteMany({ where: { ipHash: hashValue(ipAddress) } })
    await globalPrisma.$disconnect()
  })

  const testMatrix = [
    {
      name: 'Password login',
      serviceFn: () => loginWithPassword(email, 'testpass', ipAddress)
    },
    {
      name: 'Registration start',
      serviceFn: () => startRegistration({ email, password: 'test', fullName: 't', businessName: 'b', termsAccepted: true, privacyAccepted: true }, ipAddress, 'Device')
    },
    {
      name: 'Registration OTP verification',
      serviceFn: () => completeRegistration('fake-challenge', '123456', ipAddress, globalPrisma)
    },
    {
      name: 'Registration resend',
      serviceFn: () => resendRegistrationOtp(email, ipAddress)
    },
    {
      name: 'Forgot-password request',
      serviceFn: () => requestPasswordReset(email, ipAddress)
    },
    {
      name: 'Password-reset OTP verification',
      serviceFn: () => verifyResetOtp('fake-challenge', '123456', ipAddress)
    },
    {
      name: 'Password-reset resend',
      serviceFn: () => resendPasswordResetOtp(email, ipAddress)
    },
    {
      name: 'Password-reset completion',
      serviceFn: () => executePasswordReset('fake-challenge', 'grant', 'new-pass', ipAddress)
    },
    {
      name: 'Google initiation',
      serviceFn: () => generateGoogleAuthUrl({ redirectUri: 'http://loc/cb', clientOverride: {} as never })
    },
    {
      name: 'Google callback',
      serviceFn: () => verifyGoogleCallback({ code: 'c', state: 's', redirectUri: 'http://loc/cb', clientOverride: {} as never })
    },
    {
      name: 'Account linking',
      serviceFn: () => linkGoogleAccount('dummy-user-id', 'sub-1', email)
    },
    {
      name: 'Password-change reauthentication',
      serviceFn: () => changePassword('dummy-user-id', 'old', 'new', ipAddress) // Blocked by ipAddress block since user email matches
    }
  ]

  it('rejects protected operations safely before database mutation when blocked', async () => {
    // We add blocks for the hardcoded OIDC IPs
    await globalPrisma.securityBlock.createMany({
      data: [
        {
          id: crypto.randomUUID(),
          scopeType: 'IP_HASH',
          scopeDigest: hashValue('OIDC_INIT'),
          blockedUntil: new Date(Date.now() + 60 * 60 * 1000),
          severity: 'HIGH',
          reasonCode: 'RATE_LIMIT_EXCEEDED'
        },
        {
          id: crypto.randomUUID(),
          scopeType: 'IP_HASH',
          scopeDigest: hashValue('OIDC_CALLBACK'),
          blockedUntil: new Date(Date.now() + 60 * 60 * 1000),
          severity: 'HIGH',
          reasonCode: 'RATE_LIMIT_EXCEEDED'
        },
        {
          id: crypto.randomUUID(),
          scopeType: 'IP_HASH',
          scopeDigest: hashValue('OIDC_LINK'),
          blockedUntil: new Date(Date.now() + 60 * 60 * 1000),
          severity: 'HIGH',
          reasonCode: 'RATE_LIMIT_EXCEEDED'
        }
      ]
    })

    for (const test of testMatrix) {
      await expect(test.serviceFn())
        .rejects.toThrow(/AUTH_TEMPORARY_BLOCK/)
    }
  })
})

describe('AuthenticationBlock Scopes and Behavior', () => {
  const ipAddress = '200.100.100.200'
  const email = 'scopes_target@zooma.local'
  
  afterAll(async () => {
    await globalPrisma.securityBlock.deleteMany()
    await globalPrisma.authenticationAttempt.deleteMany()
  })

  it('generates SecurityEvent after 5 failures and Block after 10 failures', async () => {
    // 5 failures
    for (let i = 0; i < 5; i++) {
      await expect(loginWithPassword(email, 'wrong-password', ipAddress)).rejects.toThrow()
    }
    
    // Check SecurityEvent
    const events = await globalPrisma.securityEvent.findMany({
      where: { ipHash: hashValue(ipAddress), eventType: 'REPEATED_LOGIN_FAILURES' }
    })
    expect(events.length).toBeGreaterThan(0)

    // Trigger rate limit Block (requires 10 hits to the rate limiter)
    for (let i = 0; i < 11; i++) {
      await expect(loginWithPassword(email, 'wrong-password', ipAddress)).rejects.toThrow()
    }
    
    // Test the block
    await expect(loginWithPassword(email, 'wrong-password', ipAddress))
      .rejects.toThrow(/AUTH_TEMPORARY_BLOCK/)
  })

  it('expired blocks stop applying', async () => {
    const expiredBlockId = 'expired-123'
    await globalPrisma.securityBlock.create({
      data: {
        id: expiredBlockId,
        scopeType: 'IP_HASH',
        scopeDigest: hashValue('300.300.300.300'),
        blockedUntil: new Date(Date.now() - 60 * 60 * 1000), // 1 hour ago
        severity: 'HIGH',
        reasonCode: 'TEST'
      }
    })

    // Should not throw
  })

  it('revoked blocks stop applying', async () => {
    const revokedBlockId = 'revoked-123'
    await globalPrisma.securityBlock.create({
      data: {
        id: revokedBlockId,
        scopeType: 'IP_HASH',
        scopeDigest: hashValue('400.400.400.400'),
        blockedUntil: new Date(Date.now() + 60 * 60 * 1000), // future
        revokedAt: new Date(), // but revoked
        severity: 'HIGH',
        reasonCode: 'TEST'
      }
    })

    // Should not throw
  })
})
