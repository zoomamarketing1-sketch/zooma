import { prisma } from '@/lib/db/prisma'
import { Prisma } from '@prisma/client'

export interface UsageEventInput {
  tenantId: string
  featureKey: string
  quantity: number
  eventType: 'CONSUME' | 'RESERVE' | 'RELEASE' | 'REVERSE' | 'ADJUST'
  idempotencyKey: string
  relatedEntity?: string
}

export class UsageService {
  async processUsageEvent(input: UsageEventInput) {
    const { tenantId, featureKey, quantity, eventType, idempotencyKey, relatedEntity } = input
    
    // Usage period: current month for phase 6D (can be abstracted later)
    const now = new Date()
    const periodStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    const usagePeriod = `${periodStart.toISOString()}_${periodEnd.toISOString()}`

    return await prisma.$transaction(async (tx) => {
      // Check idempotency
      const existing = await tx.packageUsageEvent.findUnique({
        where: { idempotencyKey }
      })
      if (existing) return { alreadyProcessed: true }

      // Get or create usage record
      let record = await tx.packageUsageRecord.findUnique({
        where: { idx_usage_record_unique: { tenantId, featureKey, usagePeriodStart: periodStart, usagePeriodEnd: periodEnd } }
      })

      if (!record) {
        // Handle race condition of concurrent creations by using upsert or checking after catch
        record = await tx.packageUsageRecord.upsert({
          where: { idx_usage_record_unique: { tenantId, featureKey, usagePeriodStart: periodStart, usagePeriodEnd: periodEnd } },
          create: { tenantId, featureKey, usagePeriodStart: periodStart, usagePeriodEnd: periodEnd },
          update: {}
        })
      }

      // Record the event
      await tx.packageUsageEvent.create({
        data: {
          tenantId,
          featureKey,
          usagePeriod,
          quantity: new Prisma.Decimal(quantity),
          eventType,
          idempotencyKey,
          relatedEntity
        }
      })

      // Update the record with optimistic locking to prevent double-spending in highly concurrent scenarios
      let consumedIncrement = 0
      let reservedIncrement = 0

      if (eventType === 'CONSUME') consumedIncrement = quantity
      if (eventType === 'RESERVE') reservedIncrement = quantity
      if (eventType === 'RELEASE') reservedIncrement = -quantity
      if (eventType === 'REVERSE') consumedIncrement = -quantity
      if (eventType === 'ADJUST') consumedIncrement = quantity // Assuming ADJUST acts like an additive adjustment

      const updated = await tx.packageUsageRecord.update({
        where: {
          id: record.id,
          version: record.version
        },
        data: {
          consumedQuantity: { increment: consumedIncrement },
          reservedQuantity: { increment: reservedIncrement },
          version: { increment: 1 },
          lastUpdatedAt: new Date()
        }
      })

      // Ensure no negative usage
      if (updated.consumedQuantity.toNumber() < 0) {
        throw new Error('USAGE_ERROR: Consumed quantity cannot be negative')
      }
      if (updated.reservedQuantity.toNumber() < 0) {
        throw new Error('USAGE_ERROR: Reserved quantity cannot be negative')
      }

      return { success: true, newConsumed: updated.consumedQuantity.toNumber(), newReserved: updated.reservedQuantity.toNumber() }
    }, {
      isolationLevel: 'Serializable' // Enforce strict concurrency safety
    })
  }
}
