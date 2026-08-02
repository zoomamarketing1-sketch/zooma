import { prisma } from '@/lib/db/prisma'
import { Prisma } from '@prisma/client'

export interface CreateSecurityEventInput {
  category?: string
  eventType: string
  severity?: 'INFO' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  confidence?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CONFIRMED'
  riskScore?: number
  ruleId?: string
  requestId?: string
  correlationId?: string
  userId?: string
  tenantId?: string
  sessionId?: string
  deviceSessionId?: string
  ipHash?: string
  emailHash?: string
  userAgent?: string
  verifiedPhoneHash?: string
  route?: string
  httpMethod?: string
  sanitizedEvidence?: Prisma.InputJsonValue
  relatedBlockId?: string
}

export async function createSecurityEvent(input: CreateSecurityEventInput) {
  // Simple deduplication logic
  let dedupHash: string | null = null
  
  if (input.eventType && (input.ipHash || input.userId || input.emailHash || input.deviceSessionId)) {
    // We dedup on eventType + one of the primary identifiers within a 1-hour window
    const primaryId = input.userId || input.emailHash || input.deviceSessionId || input.ipHash
    dedupHash = `${input.eventType}:${primaryId}`
  }

  const now = new Date()

  if (dedupHash) {
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000)
    const existing = await prisma.securityEvent.findFirst({
      where: {
        dedupHash,
        lastSeenAt: { gt: oneHourAgo },
        reviewStatus: 'PENDING'
      },
      orderBy: { lastSeenAt: 'desc' }
    })

    if (existing) {
      return await prisma.securityEvent.update({
        where: { id: existing.id },
        data: {
          count: { increment: 1 },
          lastSeenAt: now,
          // Conditionally update risk score if needed, for now just increment count
        }
      })
    }
  }

  return await prisma.securityEvent.create({
    data: {
      category: input.category || 'AUTHENTICATION',
      eventType: input.eventType,
      severity: input.severity || 'INFO',
      confidence: input.confidence || 'LOW',
      riskScore: input.riskScore || 0,
      ruleId: input.ruleId,
      requestId: input.requestId,
      correlationId: input.correlationId,
      userId: input.userId,
      tenantId: input.tenantId,
      sessionId: input.sessionId,
      deviceSessionId: input.deviceSessionId,
      ipHash: input.ipHash,
      emailHash: input.emailHash,
      userAgent: input.userAgent,
      verifiedPhoneHash: input.verifiedPhoneHash,
      route: input.route,
      httpMethod: input.httpMethod,
      sanitizedEvidence: input.sanitizedEvidence || Prisma.DbNull,
      relatedBlockId: input.relatedBlockId,
      dedupHash,
      createdAt: now,
      lastSeenAt: now
    }
  })
}
