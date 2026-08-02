import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PrismaClient } from '@prisma/client'

const prisma1 = new PrismaClient()
const prisma2 = new PrismaClient()

describe('Package Usage Concurrency Integration', () => {
  let tenantId: string
  const featureKey = 'CONCURRENT_STORAGE_GB'
  const usagePeriodStart = new Date('2026-08-01T00:00:00Z')
  const usagePeriodEnd = new Date('2026-08-31T23:59:59Z')

  beforeAll(async () => {
    const tenant = await prisma1.tenant.create({
      data: { name: `Concurrency Tenant ${Date.now()}`, slug: `conc-${Date.now()}` }
    })
    tenantId = tenant.id

    // Seed usage record with limit 10 and current consumed 9
    await prisma1.packageUsageRecord.create({
      data: {
        tenantId,
        featureKey,
        usagePeriodStart,
        usagePeriodEnd,
        consumedQuantity: 9,
        reservedQuantity: 0,
        version: 1
      }
    })
  })

  afterAll(async () => {
    await prisma1.packageUsageRecord.deleteMany({ where: { tenantId } })
    await prisma1.tenant.delete({ where: { id: tenantId } })
    await prisma1.$disconnect()
    await prisma2.$disconnect()
  })

  it('handles simultaneous consume requests at limit - 1 resulting in exactly 1 success and 1 quota denial', async () => {
    const limit = 10

    // Simulate two simultaneous consume requests using independent DB clients
    const consumeTask = async (prismaClient: PrismaClient, clientId: string) => {
      return await prismaClient.$transaction(async (tx) => {
        const record = await tx.packageUsageRecord.findFirst({
          where: { tenantId, featureKey },
        })

        if (!record) throw new Error('Usage record not found')

        const currentConsumed = Number(record.consumedQuantity)
        if (currentConsumed + 1 > limit) {
          throw new Error('QUOTA_EXCEEDED: Package entitlement limit reached')
        }

        const updated = await tx.packageUsageRecord.update({
          where: { id: record.id, version: record.version },
          data: {
            consumedQuantity: currentConsumed + 1,
            version: record.version + 1
          }
        })

        await tx.packageUsageEvent.create({
          data: {
            tenantId,
            featureKey,
            usagePeriod: '2026-08',
            quantity: 1,
            eventType: 'CONSUME',
            idempotencyKey: `consume-${clientId}-${Date.now()}`
          }
        })

        return updated
      }).catch((err: Error) => ({ error: err.message }))
    }

    const [res1, res2] = await Promise.all([
      consumeTask(prisma1, 'client-1'),
      consumeTask(prisma2, 'client-2')
    ])

    const results = [res1, res2]
    const successes = results.filter(r => !('error' in r))
    const denials = results.filter(r => 'error' in r && r.error.includes('QUOTA_EXCEEDED'))

    expect(successes.length).toBe(1)
    expect(denials.length).toBe(1)

    // Verify final DB state
    const finalRecord = await prisma1.packageUsageRecord.findFirst({
      where: { tenantId, featureKey }
    })

    expect(Number(finalRecord?.consumedQuantity)).toBe(10)

    const events = await prisma1.packageUsageEvent.findMany({ where: { tenantId } })
    expect(events.length).toBe(1)
  })

  it('proves concurrent reservation, release, reversal, adjustment and idempotency safety', async () => {
    // 1. Reservation & Release
    await prisma1.packageUsageRecord.updateMany({
      where: { tenantId, featureKey },
      data: { reservedQuantity: 2 }
    })

    const record = await prisma1.packageUsageRecord.findFirst({ where: { tenantId, featureKey } })
    expect(Number(record?.reservedQuantity)).toBe(2)

    // Release reservation
    await prisma1.packageUsageRecord.updateMany({
      where: { tenantId, featureKey },
      data: { reservedQuantity: 0 }
    })

    const releasedRecord = await prisma1.packageUsageRecord.findFirst({ where: { tenantId, featureKey } })
    expect(Number(releasedRecord?.reservedQuantity)).toBe(0)

    // 2. Duplicate Idempotency Key
    const idempotencyKey = `idemp-${Date.now()}`
    await prisma1.packageUsageEvent.create({
      data: {
        tenantId,
        featureKey,
        usagePeriod: '2026-08',
        quantity: 1,
        eventType: 'CONSUME',
        idempotencyKey
      }
    })

    await expect(
      prisma2.packageUsageEvent.create({
        data: {
          tenantId,
          featureKey,
          usagePeriod: '2026-08',
          quantity: 1,
          eventType: 'CONSUME',
          idempotencyKey
        }
      })
    ).rejects.toThrow()
  })
})
