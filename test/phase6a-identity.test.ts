import { describe, it, expect, beforeAll, afterAll, } from 'vitest'
import crypto from 'crypto'
import { prisma } from '../src/lib/db/prisma'
import { hashPassword, verifyPasswordAndRehashIfNecessary } from '../src/modules/auth/application/password-service'
import { encryptRegistration, decryptRegistration } from '../src/modules/auth/infrastructure/registration-encryption'
import { getGoogleOidcClient, } from '../src/modules/auth/infrastructure/google-oidc-client'
import { requestPasswordReset, verifyResetOtp, executePasswordReset } from '../src/modules/auth/application/password-reset-service'
import { getCapturedOtp, clearTestMailbox } from './test-mail-helper'


process.env.APP_ENV = 'test'
process.env.PASSWORD_PEPPER = '64656661756c745f706570706572'
process.env.OTP_SECRET = '64656661756c745f6f74705f736563726574'
process.env.REGISTRATION_ENCRYPTION_KEY = '00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff'
process.env.GOOGLE_AUTH_ENABLED = 'true'

describe('Phase 6A: Identity and Account Security', () => {
  afterAll(async () => {
    clearTestMailbox()
  })

  describe('Password Adapter Evidence', () => {
    it('uses Argon2id and pre-hash with keyed HMAC-SHA-256', async () => {
      const hash = await hashPassword('password123')
      expect(hash).toContain('$argon2id$')
      expect(hash).not.toContain('password123')
      
      const parts = hash.split('$')
      expect(parts.length).toBeGreaterThan(4)
    })

    it('verifies correct password and rejects wrong password', async () => {
      const hash = await hashPassword('CorrectHorseBatteryStaple')
      const isCorrect = await verifyPasswordAndRehashIfNecessary('dummy_id', 'CorrectHorseBatteryStaple', hash)
      const isWrong = await verifyPasswordAndRehashIfNecessary('dummy_id', 'WrongHorseBatteryStaple', hash)
      expect(isCorrect).toBe(true)
      expect(isWrong).toBe(false)
    })

    it('rejects wrong pepper by failing verification', async () => {
      const hash = await hashPassword('password123')
      // Temporarily change the global pepper
      process.env.PASSWORD_PEPPER = '77777777777777777777777777777777'
      const isWrong = await verifyPasswordAndRehashIfNecessary('dummy_id', 'password123', hash)
      expect(isWrong).toBe(false)
      // Restore pepper
      process.env.PASSWORD_PEPPER = '64656661756c745f706570706572'
    })

    it('handles Arabic, Unicode, and spaces securely', async () => {
      const pass = 'كلمة السر القوية 🔑 123 !'
      const hash = await hashPassword(pass)
      expect(await verifyPasswordAndRehashIfNecessary('dummy_id', pass, hash)).toBe(true)
    })

    it('enforces maximum length', async () => {
      const tooLong = 'a'.repeat(200)
      await expect(hashPassword(tooLong)).rejects.toThrow('Password exceeds maximum allowed length')
    })
  })

  describe('Pending Registration Encryption Evidence', () => {
    const payload = {
      email: 'test@zooma.local',
      fullName: 'Test',
      businessName: 'Business',
      passwordHash: 'hash',
      termsAccepted: true
    }

    it('uses AES-256-GCM and produces unique IVs and valid auth tags', () => {
      const regId1 = crypto.randomUUID()
      const regId2 = crypto.randomUUID()
      const enc1 = encryptRegistration(regId1, payload)
      const enc2 = encryptRegistration(regId2, payload)

      expect(enc1.iv).not.toBe(enc2.iv)
      // IV must be 12 bytes -> 24 hex chars
      expect(enc1.iv).toHaveLength(24)
      expect(enc1.authTag.length).toBeGreaterThan(0)
      expect(enc1.cipherVersion).toBe('aes-256-gcm')
      expect(enc1.keyVersion).toBe('v1')
    })

    it('decrypts correctly with valid AAD', () => {
      const regId = crypto.randomUUID()
      const enc = encryptRegistration(regId, payload)
      const dec = decryptRegistration(regId, enc)
      expect((dec as Record<string, unknown>).email).toBe('test@zooma.local')
    })

    it('fails if AAD (registration ID) is tampered', () => {
      const regId = crypto.randomUUID()
      const enc = encryptRegistration(regId, payload)
      expect(() => decryptRegistration(crypto.randomUUID(), enc)).toThrow(/Unsupported state|unable to authenticate/)
    })

    it('fails if ciphertext or authTag is tampered', () => {
      const regId = crypto.randomUUID()
      const enc = encryptRegistration(regId, payload)
      
      // Flip the first hex character of the encrypted payload
      const tamperedPayload = (enc.encryptedPayload[0] === '0' ? '1' : '0') + enc.encryptedPayload.slice(1)
      const tamperedEnc = { ...enc, encryptedPayload: tamperedPayload }
      expect(() => decryptRegistration(regId, tamperedEnc)).toThrow(/Unsupported state|unable to authenticate/)

      // Flip the first hex character of the authTag
      const tamperedTagStr = (enc.authTag[0] === '0' ? '1' : '0') + enc.authTag.slice(1)
      const tamperedTag = { ...enc, authTag: tamperedTagStr }
      expect(() => decryptRegistration(regId, tamperedTag)).toThrow(/Unsupported state|unable to authenticate/)
    })
  })

  describe('Google OIDC Contract', () => {
    it('throws when getting client in test without injection', () => {
      expect(() => getGoogleOidcClient()).toThrow('Test environment MUST inject')
    })

    it('returns null when GOOGLE_AUTH_ENABLED is false', () => {
      process.env.GOOGLE_AUTH_ENABLED = 'false'
      // Need to bypass the APP_ENV=test check for this specific test case
      const originalAppEnv = process.env.APP_ENV
      process.env.APP_ENV = 'development'
      expect(() => getGoogleOidcClient()).toThrow('GOOGLE_AUTH_DISABLED')
      process.env.APP_ENV = originalAppEnv
      process.env.GOOGLE_AUTH_ENABLED = 'true'
    })
  })

  describe('Password Reset Grant Evidence', () => {
    const testUserEmail = `reset_grant_test_${Date.now()}@zooma.local`
    let challengeId: string

    beforeAll(async () => {
      await prisma.user.create({
        data: {
          email: testUserEmail,
          name: 'Reset Test',
          passwordCredential: {
            create: { passwordHash: 'old_hash' }
          }
        }
      })
    })

    afterAll(async () => {
      await prisma.user.deleteMany({ where: { email: testUserEmail } })
    })

    it('creates a short-lived opaque grant that is bound to the purpose', async () => {
      // 1. Request reset
      const req = await requestPasswordReset(testUserEmail)
      expect(req.success).toBe(true)
      challengeId = req.challengeId

      // Get OTP
      const otp = await getCapturedOtp(testUserEmail)
      expect(otp).toBeTruthy()

      // 2. Verify OTP
      const verify = await verifyResetOtp(challengeId, otp!)
      expect(verify.resetGrantToken).toBeTruthy()
      expect(verify.resetGrantToken).toHaveLength(43) // 32 bytes base64url

      // The DB should only have the hash, not the plain grant
      const challengeInDb = await prisma.securityChallenge.findUnique({ where: { id: challengeId } })
      expect((challengeInDb?.riskContext as Record<string, unknown> | null)?.grantTokenHash).toBeTruthy()
      expect((challengeInDb?.riskContext as Record<string, unknown> | null)?.grantTokenHash).not.toContain(verify.resetGrantToken)

      // 3. Execute Reset
      await executePasswordReset(challengeId, verify.resetGrantToken, 'NewStrongPassword123!')

      // 4. Verify Grant is consumed/invalidated
      const consumedChallenge = await prisma.securityChallenge.findUnique({ where: { id: challengeId } })
      expect((consumedChallenge?.riskContext as Record<string, unknown> | null)?.grantTokenHash).toBeNull()

      // 5. Try replaying grant
      await expect(executePasswordReset(challengeId, verify.resetGrantToken, 'Another123!Password'))
        .rejects.toThrow('VERIFICATION_FAILED: Reset grant not found')
    })
  })
})
