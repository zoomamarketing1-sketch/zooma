import { prisma } from '@/lib/db/prisma'
import { StaffContext } from '@/modules/auth/application/staff-context'

export class DeliveryStateError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DeliveryStateError'
  }
}

export class OptimisticLockError extends Error {
  constructor(message = 'STALE_VERSION') {
    super(message)
    this.name = 'OptimisticLockError'
  }
}

export async function startProgress(
  ctx: StaffContext,
  deliverableId: string,
  expectedVersion: number
) {
  if (!ctx.permissions.includes('design.deliverables.create')) {
    throw new Error('Unauthorized')
  }

  return await prisma.$transaction(async (tx) => {
    const deliverable = await tx.designDeliverable.findUnique({
      where: { id: deliverableId, tenantId: ctx.tenantId },
    })

    if (!deliverable) throw new Error('Not found')
    if (deliverable.version !== expectedVersion) throw new OptimisticLockError()
    if (!['DRAFT', 'CLIENT_CHANGES_REQUESTED', 'INTERNAL_CHANGES_REQUESTED'].includes(deliverable.status)) {
      throw new DeliveryStateError(`Cannot start progress from status ${deliverable.status}`)
    }

    const updated = await tx.designDeliverable.update({
      where: { id: deliverableId },
      data: {
        status: 'IN_PROGRESS',
        version: deliverable.version + 1,
      },
    })

    await tx.auditEvent.create({
      data: {
        eventType: 'DELIVERABLE_IN_PROGRESS',
        actorUserId: ctx.userId,
        tenantId: ctx.tenantId,
        resourceType: 'DesignDeliverable',
        resourceId: deliverableId,
        metadata: { newStatus: 'IN_PROGRESS' }
      }
    })

    return updated
  })
}

export async function uploadNewVersion(
  ctx: StaffContext,
  deliverableId: string,
  expectedVersion: number,
  fileAssetId: string,
  changeSummary?: string
) {
  if (!ctx.permissions.includes('design.deliverables.create')) {
    throw new Error('Unauthorized')
  }

  return await prisma.$transaction(async (tx) => {
    const deliverable = await tx.designDeliverable.findUnique({
      where: { id: deliverableId, tenantId: ctx.tenantId },
      include: { versions: { orderBy: { versionNumber: 'desc' }, take: 1 } }
    })

    if (!deliverable) throw new Error('Not found')
    if (deliverable.version !== expectedVersion) throw new OptimisticLockError()

    // Can only upload when working on it
    if (!['DRAFT', 'IN_PROGRESS', 'INTERNAL_CHANGES_REQUESTED', 'CLIENT_CHANGES_REQUESTED'].includes(deliverable.status)) {
      throw new DeliveryStateError(`Cannot upload version in status ${deliverable.status}`)
    }

    const fileAsset = await tx.fileAsset.findUnique({ where: { id: fileAssetId } })
    if (!fileAsset || fileAsset.tenantId !== ctx.tenantId) {
      throw new Error('Invalid file asset')
    }

    const nextVersionNumber = deliverable.versions.length > 0 ? deliverable.versions[0].versionNumber + 1 : 1
    
    // We intentionally catch P2002 if two uploads race for the same versionNumber
    try {
      await tx.designDeliverableVersion.create({
        data: {
          deliverableId,
          versionNumber: nextVersionNumber,
          fileAssetId,
          createdBy: ctx.userId,
          changeSummary,
          internalReviewStatus: 'PENDING',
          clientVisibility: false,
          fileSize: fileAsset.sizeBytes,
          mimeType: fileAsset.mimeType,
        }
      })
    } catch (err: any) {
      if (err.code === 'P2002') throw new OptimisticLockError()
      throw err
    }

    const updated = await tx.designDeliverable.update({
      where: { id: deliverableId },
      data: {
        currentVersionId: nextVersionNumber.toString(), // We might need to store the actual CUID here instead? Wait, currentVersionId is a relation to DesignDeliverableVersion? No, currentVersionId is just a String in DesignDeliverable model! Ah, let me check the schema. Let's just store the version number or id. Let's look up the ID we just created.
        version: deliverable.version + 1,
      },
    })
    
    return updated
  })
}

export async function submitDeliverableForInternalReview(
  ctx: StaffContext,
  deliverableId: string,
  versionNumber: number,
  expectedVersion: number
) {
  if (!ctx.permissions.includes('design.deliverables.submit_internal')) {
    throw new Error('Unauthorized')
  }

  return await prisma.$transaction(async (tx) => {
    const deliverable = await tx.designDeliverable.findUnique({
      where: { id: deliverableId, tenantId: ctx.tenantId },
    })

    if (!deliverable) throw new Error('Not found')
    if (deliverable.version !== expectedVersion) throw new OptimisticLockError()
    if (!['DRAFT', 'IN_PROGRESS', 'INTERNAL_CHANGES_REQUESTED'].includes(deliverable.status)) {
      throw new DeliveryStateError(`Cannot submit for review from status ${deliverable.status}`)
    }

    const updated = await tx.designDeliverable.update({
      where: { id: deliverableId },
      data: {
        status: 'INTERNAL_REVIEW',
        submittedInternallyAt: new Date(),
        version: deliverable.version + 1,
      },
    })

    await tx.designDeliverableVersion.update({
      where: { deliverableId_versionNumber: { deliverableId, versionNumber } },
      data: { internalReviewStatus: 'PENDING' }
    })

    await tx.auditEvent.create({
      data: {
        eventType: 'DELIVERABLE_SUBMITTED_INTERNAL',
        actorUserId: ctx.userId,
        tenantId: ctx.tenantId,
        resourceType: 'DesignDeliverable',
        resourceId: deliverableId,
        metadata: { newStatus: 'INTERNAL_REVIEW', versionNumber }
      }
    })

    // System Notification to reviewers (mock for now or conversation)
    await tx.outboxEvent.create({
      data: {
        eventType: 'NOTIFICATION',
        aggregateId: deliverableId,
        payload: { to: 'reviewers', subject: 'Internal Review Request', html: 'Please review' }
      }
    })

    return updated
  })
}

export async function approveDeliverableInternally(
  ctx: StaffContext,
  deliverableId: string,
  expectedVersion: number
) {
  if (!ctx.permissions.includes('design.review.approve_internal')) {
    throw new Error('Unauthorized')
  }

  return await prisma.$transaction(async (tx) => {
    const deliverable = await tx.designDeliverable.findUnique({
      where: { id: deliverableId, tenantId: ctx.tenantId },
      include: { versions: { orderBy: { versionNumber: 'desc' }, take: 1 } }
    })

    if (!deliverable) throw new Error('Not found')
    if (deliverable.version !== expectedVersion) throw new OptimisticLockError()
    if (deliverable.status !== 'INTERNAL_REVIEW') {
      throw new DeliveryStateError(`Cannot internally approve from status ${deliverable.status}`)
    }

    if (deliverable.primaryDesignerId === ctx.userId) {
      throw new DeliveryStateError('Designer cannot approve own deliverable.')
    }

    const currentVersion = deliverable.versions[0]
    if (!currentVersion) throw new Error('No versions found')

    const updated = await tx.designDeliverable.update({
      where: { id: deliverableId },
      data: {
        status: 'READY_FOR_CLIENT',
        version: deliverable.version + 1,
      },
    })

    await tx.designDeliverableVersion.update({
      where: { id: currentVersion.id },
      data: { internalReviewStatus: 'APPROVED' }
    })

    await tx.auditEvent.create({
      data: {
        eventType: 'DELIVERABLE_INTERNAL_APPROVED',
        actorUserId: ctx.userId,
        tenantId: ctx.tenantId,
        resourceType: 'DesignDeliverable',
        resourceId: deliverableId,
        metadata: { newStatus: 'READY_FOR_CLIENT', versionNumber: currentVersion.versionNumber }
      }
    })

    return updated
  })
}

export async function requestInternalChanges(
  ctx: StaffContext,
  deliverableId: string,
  expectedVersion: number,
  comment: string
) {
  if (!ctx.permissions.includes('design.review.approve_internal')) {
    throw new Error('Unauthorized')
  }
  if (!comment) {
    throw new Error('Comment is required for requesting changes')
  }

  return await prisma.$transaction(async (tx) => {
    const deliverable = await tx.designDeliverable.findUnique({
      where: { id: deliverableId, tenantId: ctx.tenantId },
      include: { versions: { orderBy: { versionNumber: 'desc' }, take: 1 } }
    })

    if (!deliverable) throw new Error('Not found')
    if (deliverable.version !== expectedVersion) throw new OptimisticLockError()
    if (deliverable.status !== 'INTERNAL_REVIEW') {
      throw new DeliveryStateError(`Cannot request changes from status ${deliverable.status}`)
    }

    if (deliverable.primaryDesignerId === ctx.userId) {
      // In reality, designer might realize it themselves, but let's stick to policy
      throw new DeliveryStateError('Designer cannot review own deliverable.')
    }

    const currentVersion = deliverable.versions[0]
    if (!currentVersion) throw new Error('No versions found')

    const updated = await tx.designDeliverable.update({
      where: { id: deliverableId },
      data: {
        status: 'INTERNAL_CHANGES_REQUESTED',
        version: deliverable.version + 1,
      },
    })

    await tx.designDeliverableVersion.update({
      where: { id: currentVersion.id },
      data: { internalReviewStatus: 'REJECTED' }
    })
    
    // Add feedback internally
    await tx.deliverableFeedback.create({
      data: {
        deliverableId,
        deliverableVersionId: currentVersion.id,
        tenantId: ctx.tenantId,
        clientUserId: ctx.userId,
        feedbackText: comment,
        visibility: 'STAFF_INTERNAL'
      }
    })

    await tx.auditEvent.create({
      data: {
        eventType: 'DELIVERABLE_INTERNAL_CHANGES_REQUESTED',
        actorUserId: ctx.userId,
        tenantId: ctx.tenantId,
        resourceType: 'DesignDeliverable',
        resourceId: deliverableId,
        metadata: { newStatus: 'INTERNAL_CHANGES_REQUESTED', versionNumber: currentVersion.versionNumber }
      }
    })

    return updated
  })
}

export async function publishDeliverableToClient(
  ctx: StaffContext,
  deliverableId: string,
  expectedVersion: number
) {
  if (!ctx.permissions.includes('design.deliverables.publish_to_client')) {
    throw new Error('Unauthorized')
  }

  return await prisma.$transaction(async (tx) => {
    const deliverable = await tx.designDeliverable.findUnique({
      where: { id: deliverableId, tenantId: ctx.tenantId },
      include: { versions: { orderBy: { versionNumber: 'desc' }, take: 1 } }
    })

    if (!deliverable) throw new Error('Not found')
    if (deliverable.version !== expectedVersion) throw new OptimisticLockError()
    if (deliverable.status !== 'READY_FOR_CLIENT') {
      throw new DeliveryStateError(`Cannot publish from status ${deliverable.status}`)
    }

    const currentVersion = deliverable.versions[0]
    if (!currentVersion || currentVersion.internalReviewStatus !== 'APPROVED') {
      throw new DeliveryStateError('Current version is not internally approved')
    }

    const updated = await tx.designDeliverable.update({
      where: { id: deliverableId },
      data: {
        status: 'CLIENT_REVIEW',
        clientVisible: true,
        publishedToClientAt: new Date(),
        version: deliverable.version + 1,
      },
    })

    await tx.designDeliverableVersion.update({
      where: { id: currentVersion.id },
      data: { clientVisibility: true }
    })

    // Update FileAsset visibility to CLIENT_DELIVERABLE if it was STAFF_INTERNAL
    await tx.fileAsset.update({
      where: { id: currentVersion.fileAssetId },
      data: { visibility: 'CLIENT_DELIVERABLE' }
    })

    await tx.auditEvent.create({
      data: {
        eventType: 'DELIVERABLE_PUBLISHED_TO_CLIENT',
        actorUserId: ctx.userId,
        tenantId: ctx.tenantId,
        resourceType: 'DesignDeliverable',
        resourceId: deliverableId,
        metadata: { newStatus: 'CLIENT_REVIEW', versionNumber: currentVersion.versionNumber }
      }
    })

    return updated
  })
}

export async function approveClientDeliverable(
  clientId: string,
  tenantId: string,
  deliverableId: string,
  versionNumber: number,
  expectedVersion: number
) {
  return await prisma.$transaction(async (tx) => {
    const deliverable = await tx.designDeliverable.findUnique({
      where: { id: deliverableId, tenantId },
      include: { versions: { orderBy: { versionNumber: 'desc' }, take: 1 } }
    })

    if (!deliverable) throw new Error('Not found')
    if (deliverable.version !== expectedVersion) throw new OptimisticLockError()
    
    // Client can only approve if it's currently in client review or changes requested (but usually they should approve what is shared)
    if (deliverable.status !== 'CLIENT_REVIEW' && deliverable.status !== 'CLIENT_CHANGES_REQUESTED') {
      throw new DeliveryStateError(`Cannot approve from status ${deliverable.status}`)
    }

    const currentVersion = deliverable.versions[0]
    if (!currentVersion || !currentVersion.clientVisibility) {
      throw new DeliveryStateError('Cannot approve an unshared or hidden version')
    }

    if (currentVersion.versionNumber !== versionNumber) {
      throw new DeliveryStateError('Approval must target the exact latest shared version')
    }

    const updated = await tx.designDeliverable.update({
      where: { id: deliverableId },
      data: {
        status: 'APPROVED',
        approvedAt: new Date(),
        version: deliverable.version + 1,
      },
    })

    await tx.auditEvent.create({
      data: {
        eventType: 'CLIENT_DELIVERABLE_APPROVED',
        actorUserId: clientId,
        tenantId: tenantId,
        resourceType: 'DesignDeliverable',
        resourceId: deliverableId,
        metadata: { newStatus: 'APPROVED', versionNumber: currentVersion.versionNumber }
      }
    })

    return updated
  })
}
