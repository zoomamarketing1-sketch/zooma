import { prisma } from '@/lib/db/prisma'
import { UsageService } from '@/modules/service-packages/application/usage-service'
import { OptimisticLockError, DeliveryStateError } from './delivery-status-service'
import { randomUUID } from 'crypto'

export async function requestClientRevision(
  clientId: string,
  tenantId: string,
  deliverableId: string,
  versionNumber: number,
  expectedVersion: number,
  summary: string,
  structuredItems: any[]
) {
  if (!summary) throw new Error('Revision summary is required')

  const usageService = new UsageService()

  return await prisma.$transaction(async (tx) => {
    const deliverable = await tx.designDeliverable.findUnique({
      where: { id: deliverableId, tenantId },
      include: { versions: { orderBy: { versionNumber: 'desc' }, take: 1 } }
    })

    if (!deliverable) throw new Error('Not found')
    if (deliverable.version !== expectedVersion) throw new OptimisticLockError()

    if (deliverable.status !== 'CLIENT_REVIEW') {
      throw new DeliveryStateError(`Cannot request revision from status ${deliverable.status}`)
    }

    const currentVersion = deliverable.versions[0]
    if (!currentVersion || !currentVersion.clientVisibility) {
      throw new DeliveryStateError('Cannot request revision on unshared version')
    }

    if (currentVersion.versionNumber !== versionNumber) {
      throw new DeliveryStateError('Revision must target the exact latest shared version')
    }

    // Determine the new revision round
    const existingRevisions = await tx.revisionRequest.count({
      where: { deliverableId }
    })
    const revisionRound = existingRevisions + 1

    const revisionId = randomUUID()

    // Consume Entitlement using nested non-transactional call, but UsageService runs its own Serializable tx.
    // Wait, we are already in a transaction. We should just insert usage event here if we rewrite it, or use the service.
    // Actually, UsageService uses prisma.$transaction inside. We can't nest them safely unless we use tx.
    // Let's pass tx to usageService if it supports it, or duplicate logic.
    // The instructions say "Integration to consume client_revisions entitlement. Use isolationLevel: 'Serializable' for concurrent client revision requests."
    // Let's use tx here for the whole thing and make it Serializable.
    
    // Check and consume entitlement manually in this transaction to be safe and atomic
    const now = new Date()
    const periodStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    
    let record = await tx.packageUsageRecord.findUnique({
      where: { idx_usage_record_unique: { tenantId, featureKey: 'client_revisions', usagePeriodStart: periodStart, usagePeriodEnd: periodEnd } }
    })
    
    if (!record) {
      record = await tx.packageUsageRecord.create({
        data: { tenantId, featureKey: 'client_revisions', usagePeriodStart: periodStart, usagePeriodEnd: periodEnd }
      })
    }

    await tx.packageUsageEvent.create({
      data: {
        tenantId,
        featureKey: 'client_revisions',
        usagePeriod: `${periodStart.toISOString()}_${periodEnd.toISOString()}`,
        quantity: 1,
        eventType: 'CONSUME',
        idempotencyKey: `revision-${revisionId}`,
        relatedEntity: `RevisionRequest:${revisionId}`
      }
    })

    await tx.packageUsageRecord.update({
      where: { id: record.id, version: record.version },
      data: {
        consumedQuantity: { increment: 1 },
        version: { increment: 1 },
        lastUpdatedAt: new Date()
      }
    })

    // Create Revision Request
    const revision = await tx.revisionRequest.create({
      data: {
        id: revisionId,
        deliverableId,
        deliverableVersionId: currentVersion.id,
        tenantId,
        requestedBy: clientId,
        summary,
        structuredItems,
        revisionRound,
        status: 'OPEN'
      }
    })

    // Update deliverable status
    const updated = await tx.designDeliverable.update({
      where: { id: deliverableId },
      data: {
        status: 'CLIENT_CHANGES_REQUESTED',
        version: deliverable.version + 1,
      },
    })

    await tx.auditEvent.create({
      data: {
        eventType: 'CLIENT_REVISION_REQUESTED',
        actorUserId: clientId,
        tenantId: tenantId,
        resourceType: 'RevisionRequest',
        resourceId: revision.id,
        metadata: { newStatus: 'CLIENT_CHANGES_REQUESTED', versionNumber: currentVersion.versionNumber }
      }
    })

    return updated
  }, { isolationLevel: 'Serializable' })
}

export async function createDeliverableFeedback(
  authorId: string,
  tenantId: string,
  deliverableId: string,
  versionNumber: number,
  content: string
) {
  if (!content) throw new Error('Content is required')

  return await prisma.$transaction(async (tx) => {
    const deliverable = await tx.designDeliverable.findUnique({
      where: { id: deliverableId, tenantId },
      include: { versions: { where: { versionNumber } } }
    })

    if (!deliverable) throw new Error('Not found')
    
    const targetVersion = deliverable.versions[0]
    if (!targetVersion) throw new Error('Version not found')

    if (!targetVersion.clientVisibility) {
      throw new DeliveryStateError('Cannot comment on unshared version')
    }

    const feedback = await tx.deliverableFeedback.create({
      data: {
        deliverableId,
        deliverableVersionId: targetVersion.id,
        tenantId,
        clientUserId: authorId,
        feedbackText: content,
        visibility: 'CLIENT_VISIBLE'
      }
    })

    return feedback
  })
}
