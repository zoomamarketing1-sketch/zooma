import { describe, it, expect, beforeEach } from 'vitest'
import { createPreAuthTransaction, consumePreAuthTransaction } from '../src/modules/auth/application/mfa-preauth-service'
import { prisma } from '@/lib/db/prisma'

describe('MFA Pre-Auth Service', () => {
  beforeEach(async () => {
    await prisma.mfaPreAuthTransaction.deleteMany()
    await prisma.user.deleteMany()
  })

  it('creates and consumes a valid transaction', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'test_mfa@zooma.local',
        name: 'Test MFA',
      }
    })

    const token = await createPreAuthTransaction(user.id, 'ADMIN')
    expect(token).toBeTruthy()

    const result = await consumePreAuthTransaction(token)
    expect(result).not.toBeNull()
    expect(result?.userId).toBe(user.id)
    expect(result?.workspace).toBe('ADMIN')

    // Second consumption should fail (one-time use)
    const result2 = await consumePreAuthTransaction(token)
    expect(result2).toBeNull()
  })

  it('rejects an expired transaction', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'test_mfa_exp@zooma.local',
        name: 'Test MFA',
      }
    })

    const token = await createPreAuthTransaction(user.id, 'ADMIN')

    // Manually expire it
    await prisma.mfaPreAuthTransaction.update({
      where: { id: token },
      data: { expiresAt: new Date(Date.now() - 1000) }
    })

    const result = await consumePreAuthTransaction(token)
    expect(result).toBeNull()
  })
})
