import { prisma } from '@/lib/db/prisma'
import { getMailProvider } from '../infrastructure/mail'

export interface OutboxPayload {
  to: string | string[]
  subject: string
  html: string
}

export class OutboxProcessor {
  async processPendingEvents(batchSize = 50): Promise<void> {
    const events = await prisma.outboxEvent.findMany({
      where: {
        status: 'PENDING',
        nextAttemptAt: { lte: new Date() }
      },
      orderBy: { createdAt: 'asc' },
      take: batchSize
    })

    if (events.length === 0) return

    const provider = getMailProvider()

    for (const event of events) {
      try {
        const payload = event.payload as unknown as OutboxPayload
        
        // Use an idempotency key derived from the event ID to ensure safe retries
        const result = await provider.send({
          to: payload.to,
          subject: payload.subject,
          html: payload.html,
          idempotencyKey: `outbox-${event.id}-${event.attemptCount}`
        })

        if (result.error) {
          throw new Error(result.error)
        }

        await prisma.outboxEvent.update({
          where: { id: event.id },
          data: {
            status: 'PUBLISHED',
            publishedAt: new Date()
          }
        })
      } catch (error: unknown) {
        const attemptCount = event.attemptCount + 1
        const maxAttempts = 5
        const isPermanent = attemptCount >= maxAttempts

        await prisma.outboxEvent.update({
          where: { id: event.id },
          data: {
            status: isPermanent ? 'DEAD_LETTER' : 'PENDING',
            attemptCount,
            lastFailureCat: (error as Error)?.message?.substring(0, 200) || 'Unknown error',
            // Exponential backoff
            nextAttemptAt: isPermanent ? undefined : new Date(Date.now() + Math.pow(2, attemptCount) * 1000 * 60)
          }
        })
      }
    }
  }
}
