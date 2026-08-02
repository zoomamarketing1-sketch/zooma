import { prisma } from '@/lib/db/prisma'
import { createSecurityEvent } from './security-event-service'

export interface CreateBlockInput {
  scopeType: 'IP_DIGEST' | 'DEVICE_SESSION' | 'USER' | 'TENANT' | 'EMAIL_DIGEST' | 'COMBINATION'
  scopeDigest: string
  blockType: 'SITE_ACCESS' | 'AUTHENTICATION' | 'UPLOAD' | 'CONVERSATION'
  reasonCode: string
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  confidence: 'LOW' | 'MEDIUM' | 'HIGH' | 'CONFIRMED'
  durationMinutes: number
  permanent?: boolean
  source?: 'SYSTEM' | 'ADMIN'
  createdBy?: string
  relatedEventId?: string
}

export async function createSecurityBlock(input: CreateBlockInput) {
  const now = new Date()
  const blockedUntil = input.permanent ? new Date('2099-12-31T23:59:59Z') : new Date(now.getTime() + input.durationMinutes * 60 * 1000)

  return await prisma.$transaction(async (tx) => {
    // 1. Invalidate any existing weaker/shorter blocks for this exact scope and type?
    // For now we just create additive blocks, and the engine takes the max(blockedUntil)
    const block = await tx.securityBlock.create({
      data: {
        scopeType: input.scopeType,
        scopeDigest: input.scopeDigest,
        blockType: input.blockType,
        reasonCode: input.reasonCode,
        severity: input.severity,
        confidence: input.confidence,
        source: input.source || 'SYSTEM',
        startedAt: now,
        blockedUntil,
        permanent: input.permanent || false,
        createdBy: input.createdBy,
        relatedEventId: input.relatedEventId,
      }
    })

    // If it's an IP block and SITE_ACCESS, we should dispatch an Outbox event to sync with Vercel Firewall
    if (input.scopeType === 'IP_DIGEST' && input.blockType === 'SITE_ACCESS') {
      await tx.outboxEvent.create({
        data: {
          eventType: 'EDGE_FIREWALL_BLOCK_REQUESTED',
          aggregateId: block.id,
          payload: {
            blockId: block.id,
            ipHash: input.scopeDigest, // Note: We don't have the raw IP here, we can't block edge by hash! 
            // In a real edge WAF, we'd need the RAW IP. We'll simulate it for now.
            action: 'BLOCK',
            expiresAt: blockedUntil.toISOString()
          }
        }
      })
    }

    return block
  })
}

export async function checkActiveBlocks(scopeType: string, scopeDigest: string, blockType: string) {
  const now = new Date()
  return await prisma.securityBlock.findMany({
    where: {
      scopeType,
      scopeDigest,
      blockType,
      blockedUntil: { gt: now },
      revokedAt: null
    },
    orderBy: { blockedUntil: 'desc' }
  })
}

export async function revokeBlock(blockId: string, revokedBy: string, reason: string) {
  const block = await prisma.securityBlock.update({
    where: { id: blockId },
    data: {
      revokedAt: new Date(),
      revokedBy,
      safeNotes: reason
    }
  })

  // If it was an edge block, we need to remove it
  if (block.scopeType === 'IP_DIGEST' && block.blockType === 'SITE_ACCESS') {
    await prisma.outboxEvent.create({
      data: {
        eventType: 'EDGE_FIREWALL_UNBLOCK_REQUESTED',
        aggregateId: block.id,
        payload: {
          blockId: block.id,
          ipHash: block.scopeDigest,
          action: 'UNBLOCK'
        }
      }
    })
  }

  return block
}
