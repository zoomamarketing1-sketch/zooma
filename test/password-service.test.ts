import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { hashPassword, verifyPasswordAndRehashIfNecessary, setPassword, validatePasswordPolicy } from '../src/modules/auth/application/password-service'
import { prisma } from '@/lib/db/prisma'

describe('Password Service', () => {
  beforeEach(async () => {
    vi.stubEnv('PASSWORD_PEPPER', Buffer.from('test_pepper').toString('hex'))
    await prisma.passwordCredential.deleteMany()
    await prisma.user.deleteMany()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('rejects passwords over 128 characters', async () => {
    const longPassword = 'a'.repeat(129)
    await expect(hashPassword(longPassword)).rejects.toThrow('Password exceeds maximum allowed length of 128 characters.')
  })

  it('validates password policy', () => {
    expect(validatePasswordPolicy('short')).toBe(false)
    expect(validatePasswordPolicy('a'.repeat(129))).toBe(false)
    expect(validatePasswordPolicy('valid_length_password123')).toBe(true)
  })

  it('verifies a correct password and correctly implements the pepper', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'test_pepper@zooma.local',
        name: 'Test Pepper',
      }
    })

    const plainPassword = 'my_secure_password'
    await setPassword(user.id, plainPassword)

    const credential = await prisma.passwordCredential.findUniqueOrThrow({
      where: { userId: user.id }
    })

    const isValid = await verifyPasswordAndRehashIfNecessary(user.id, plainPassword, credential.passwordHash)
    expect(isValid).toBe(true)
    
    const isInvalid = await verifyPasswordAndRehashIfNecessary(user.id, 'wrong_password', credential.passwordHash)
    expect(isInvalid).toBe(false)
  })

  it('throws in production if PASSWORD_PEPPER is missing', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('APP_ENV', 'production')
    delete process.env.PASSWORD_PEPPER

    await expect(hashPassword('somepassword')).rejects.toThrow('PRODUCTION_CONFIGURATION_ERROR: PASSWORD_PEPPER is missing.')
  })
})
