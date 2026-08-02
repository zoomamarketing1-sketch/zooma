import { prisma } from '@/lib/db/prisma'

export interface RecordSignalInput {
  signalType: string // e.g. "AUTH_FAILURE", "IMPOSSIBLE_TRAVEL", "UNUSUAL_UA"
  weight: number
  confidence: 'LOW' | 'MEDIUM' | 'HIGH' | 'CONFIRMED'
  scopeType: 'IP_DIGEST' | 'DEVICE_SESSION' | 'USER' | 'EMAIL_DIGEST'
  scopeDigest: string
  ruleVersion?: string
  eventId?: string
  expiresInMinutes?: number
}

export async function recordSecuritySignal(input: RecordSignalInput) {
  const now = new Date()
  const expiresAt = new Date(now.getTime() + (input.expiresInMinutes || 60) * 60 * 1000)

  return await prisma.securitySignal.create({
    data: {
      signalType: input.signalType,
      weight: input.weight,
      confidence: input.confidence,
      scopeType: input.scopeType,
      scopeDigest: input.scopeDigest,
      ruleVersion: input.ruleVersion,
      eventId: input.eventId,
      expiresAt
    }
  })
}

export async function getActiveSignals(scopeType: string, scopeDigest: string) {
  return await prisma.securitySignal.findMany({
    where: {
      scopeType,
      scopeDigest,
      expiresAt: { gt: new Date() }
    }
  })
}

export async function clearSignalsForScope(scopeType: string, scopeDigest: string) {
  return await prisma.securitySignal.deleteMany({
    where: {
      scopeType,
      scopeDigest
    }
  })
}
