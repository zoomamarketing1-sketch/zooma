import { prisma } from '@/lib/db/prisma'
import { randomBytes } from 'crypto'

// ─── Public-facing DTOs (no internal data) ──────────────────────────────────

export interface AppealSubmissionInput {
  blockId: string
  contactEmail: string
  appealMessage: string
  userId?: string
}

export interface ClientAppealStatusDto {
  publicReference: string
  status: string           // SUBMITTED | UNDER_REVIEW | APPROVED | REJECTED
  createdAt: Date
  // No: internalNotes, reviewerId, decision details, block internals
}

export interface AppealListItemDto {
  id: string
  publicReference: string
  blockId: string
  status: string
  createdAt: Date
  contactEmail: string | null
}

export interface AppealReviewInput {
  appealId: string
  reviewerId: string
  decision: 'APPROVED' | 'REJECTED'
  internalNotes?: string
  resolutionReason: string
  /** Required for APPROVED decisions — step-up must be verified before calling */
  stepUpVerified?: boolean
}

// ─── Rate-limit store (in-memory for test; production uses Redis) ────────────
// Maps contactEmail → { count, windowStart }
const appealRateStore = new Map<string, { count: number; windowStart: number }>()
const APPEAL_RATE_LIMIT = 3     // max 3 appeals per hour per email
const APPEAL_WINDOW_MS = 60 * 60 * 1000

function checkAppealRateLimit(contactEmail: string): void {
  const now = Date.now()
  const entry = appealRateStore.get(contactEmail)
  if (!entry || now - entry.windowStart > APPEAL_WINDOW_MS) {
    appealRateStore.set(contactEmail, { count: 1, windowStart: now })
    return
  }
  if (entry.count >= APPEAL_RATE_LIMIT) {
    throw new Error('APPEAL_RATE_LIMITED: Too many appeal submissions. Try again later.')
  }
  entry.count += 1
}

export function resetRateLimits() {
  appealRateStore.clear()
}

// ─── Services ────────────────────────────────────────────────────────────────

export async function submitAppeal(input: AppealSubmissionInput): Promise<ClientAppealStatusDto> {
  if (!input.blockId || !input.contactEmail || !input.appealMessage) {
    throw new Error('INVALID_INPUT: Missing required fields')
  }

  checkAppealRateLimit(input.contactEmail)

  const existing = await prisma.blockAppeal.findFirst({
    where: {
      blockId: input.blockId,
      contactEmail: input.contactEmail,
      status: { in: ['SUBMITTED', 'UNDER_REVIEW'] }
    }
  })

  if (existing) {
    throw new Error('DUPLICATE_APPEAL: An active appeal already exists for this block')
  }

  const publicReference = randomBytes(8).toString('hex').toUpperCase()

  const appeal = await prisma.blockAppeal.create({
    data: {
      blockId: input.blockId,
      contactEmail: input.contactEmail,
      appealMessage: input.appealMessage,
      userId: input.userId,
      publicReference,
      status: 'SUBMITTED',
    }
  })

  // Log Security Event
  await prisma.securityEvent.create({
    data: {
      eventType: 'APPEAL_SUBMITTED',
      severity: 'INFO',
      confidence: 'HIGH',
      safeMetadata: { description: `Appeal submitted for block ${input.blockId}`, appealId: appeal.id, publicReference },
      dedupHash: randomBytes(16).toString('hex'), // Prevent grouping
    }
  })

  return {
    publicReference: appeal.publicReference,
    status: appeal.status,
    createdAt: appeal.createdAt
  }
}

export async function listAppeals(): Promise<AppealListItemDto[]> {
  const appeals = await prisma.blockAppeal.findMany({
    orderBy: { createdAt: 'desc' }
  })
  
  return appeals.map(a => ({
    id: a.id,
    publicReference: a.publicReference,
    blockId: a.blockId,
    status: a.status,
    createdAt: a.createdAt,
    contactEmail: a.contactEmail
  }))
}

export async function reviewAppeal(input: AppealReviewInput): Promise<void> {
  if (input.decision === 'APPROVED' && !input.stepUpVerified) {
    throw new Error('STEP_UP_REQUIRED: Step-up authentication required to approve appeals')
  }

  // Use a transaction for optimistic locking via updateMany (assuming version field exists, if not just atomic update)
  await prisma.$transaction(async (tx) => {
    const appeal = await tx.blockAppeal.findUnique({ where: { id: input.appealId } })
    if (!appeal) throw new Error('NOT_FOUND: Appeal not found')
    if (appeal.status === 'APPROVED' || appeal.status === 'REJECTED') {
      throw new Error('ALREADY_RESOLVED: Appeal is already resolved')
    }

    await tx.blockAppeal.update({
      where: { id: input.appealId },
      data: {
        status: input.decision,
        reviewerId: input.reviewerId,
        internalNotes: input.internalNotes,
        resolutionReason: input.resolutionReason,
        reviewedAt: new Date()
      }
    })

    if (input.decision === 'APPROVED') {
      await tx.securityBlock.updateMany({
        where: { id: appeal.blockId, revokedAt: null },
        data: {
          revokedAt: new Date(),
          revokedBy: input.reviewerId,
          appealStatus: 'APPROVED'
        }
      })
    }

    await tx.securityEvent.create({
      data: {
        eventType: 'APPEAL_REVIEWED',
        severity: input.decision === 'APPROVED' ? 'WARNING' : 'INFO',
        confidence: 'HIGH',
        safeMetadata: { description: `Appeal ${appeal.publicReference} ${input.decision}`, appealId: appeal.id, decision: input.decision },
        dedupHash: randomBytes(16).toString('hex')
      }
    })
  })
}
