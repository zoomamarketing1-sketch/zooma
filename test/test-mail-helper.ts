import fs from 'fs'
import path from 'path'
import { prisma } from '@/lib/db/prisma'
import { decryptOutboxPayload, EncryptedPayload } from '@/lib/security/outbox-encryption'
import crypto from 'crypto'

export async function getCapturedOtp(email: string): Promise<string | null> {
  const recipientHash = crypto.createHash('sha256').update(email.toLowerCase().trim()).digest('hex')

  const events = await prisma.outboxEvent.findMany({
    where: {
      eventType: { in: ['REGISTRATION_OTP', 'PASSWORD_RESET_OTP'] },
      aggregateId: recipientHash,
    },
    orderBy: { createdAt: 'desc' },
    take: 1
  })

  if (events.length === 0) return null

  const event = events[0]
  try {
    const encrypted = event.payload as unknown as EncryptedPayload
    const payload = decryptOutboxPayload(encrypted, {
      eventId: event.id,
      eventType: event.eventType,
      purpose: event.purpose || '',
      recipientHash: event.aggregateId
    }) as { html: string }
    
    const match = payload.html.match(/OTP is ([a-zA-Z0-9]+)/)
    return match ? match[1] : null
  } catch (e) {
    console.error(`[getCapturedOtp] Error decrypting:`, e)
    return null
  }
}

export function clearTestMailbox() {
  if (process.env.APP_ENV !== 'test') {
    throw new Error('Test mailbox is only available in APP_ENV=test')
  }
  
  const runId = process.env.TEST_RUN_ID
  const workerId = process.env.TEST_WORKER_ID
  if (!runId || !workerId) return

  const baseDir = path.join(process.cwd(), '.storage', 'test-mail', runId, workerId)
  if (fs.existsSync(baseDir)) {
    fs.rmSync(baseDir, { recursive: true, force: true })
  }
}
