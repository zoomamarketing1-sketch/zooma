import { prisma } from '@/lib/db/prisma'
import { getMailProvider } from '../infrastructure/mail'
import { decryptOutboxPayload, EncryptedPayload } from '@/lib/security/outbox-encryption'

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
        const encrypted = event.payload as unknown as EncryptedPayload
        if (!encrypted || !encrypted.algorithm) {
          throw new Error('Unencrypted or invalid payload format')
        }

        const payload = decryptOutboxPayload(encrypted, {
          eventId: event.id,
          eventType: event.eventType,
          purpose: event.purpose || '',
          recipientHash: event.aggregateId
        }) as OutboxPayload
        
        const result = await provider.send({
          to: payload.to,
          subject: payload.subject,
          html: payload.html,
          idempotencyKey: `outbox-${event.id}-${event.attemptCount}`
        })

        if (result.error) {
          throw new Error(result.error)
        }

        // Redact payload on success
        await prisma.outboxEvent.update({
          where: { id: event.id },
          data: {
            status: 'PUBLISHED',
            publishedAt: new Date(),
            payload: { redacted: true }
          }
        })
      } catch (error: unknown) {
        const attemptCount = event.attemptCount + 1
        const maxAttempts = 5
        const isPermanent = attemptCount >= maxAttempts

        // Note: We DO NOT store the plaintext payload or OTP in lastFailureCat
        const errorMessage = (error as Error)?.message?.substring(0, 200) || 'Unknown error'
        
        await prisma.outboxEvent.update({
          where: { id: event.id },
          data: {
            status: isPermanent ? 'DEAD_LETTER' : 'PENDING',
            attemptCount,
            lastFailureCat: errorMessage,
            nextAttemptAt: isPermanent ? undefined : new Date(Date.now() + Math.pow(2, attemptCount) * 1000 * 60)
          }
        })
      }
    }
  }
}
