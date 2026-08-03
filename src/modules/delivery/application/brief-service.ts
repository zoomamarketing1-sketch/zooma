import { prisma } from '@/lib/db/prisma'
import { StaffContext } from '@/modules/auth/application/staff-context'

export class BriefStateError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'BriefStateError'
  }
}

export async function markBriefReady(ctx: StaffContext, briefId: string) {
  if (!ctx.permissions.includes('delivery.briefs.manage')) {
    throw new Error('Unauthorized')
  }

  return await prisma.$transaction(async (tx) => {
    const brief = await tx.projectBrief.findUnique({
      where: { id: briefId, tenantId: ctx.tenantId }
    })

    if (!brief) throw new Error('Not found')
    
    if (brief.status !== 'DRAFT' && brief.status !== 'NEEDS_CLARIFICATION') {
      throw new BriefStateError(`Cannot mark ready from status ${brief.status}`)
    }

    const updated = await tx.projectBrief.update({
      where: { id: briefId },
      data: {
        status: 'READY',
        updatedBy: ctx.userId
      }
    })

    // Also activate or create a Task if needed (for simplicity, we create a generic task if one doesn't exist)
    const existingTask = await tx.task.findFirst({
      where: { projectId: brief.projectId, title: `Deliverable: ${brief.title}` }
    })

    if (!existingTask) {
      await tx.task.create({
        data: {
          title: `Deliverable: ${brief.title}`,
          description: `Deliverable based on brief: ${brief.title}`,
          status: 'OPEN',
          projectId: brief.projectId,
          tenantId: ctx.tenantId
        }
      })
    }

    await tx.auditEvent.create({
      data: {
        eventType: 'BRIEF_MARKED_READY',
        actorUserId: ctx.userId,
        tenantId: ctx.tenantId,
        resourceType: 'ProjectBrief',
        resourceId: brief.id,
        metadata: { newStatus: 'READY' }
      }
    })

    return updated
  })
}

export async function startBriefProgress(ctx: StaffContext, briefId: string) {
  if (!ctx.permissions.includes('delivery.briefs.manage') && !ctx.permissions.includes('design.deliverables.create')) {
    throw new Error('Unauthorized')
  }

  return await prisma.$transaction(async (tx) => {
    const brief = await tx.projectBrief.findUnique({
      where: { id: briefId, tenantId: ctx.tenantId }
    })

    if (!brief) throw new Error('Not found')
    
    if (brief.status !== 'READY') {
      throw new BriefStateError(`Cannot start progress from status ${brief.status}`)
    }

    const updated = await tx.projectBrief.update({
      where: { id: briefId },
      data: {
        status: 'IN_PROGRESS',
        updatedBy: ctx.userId
      }
    })

    await tx.auditEvent.create({
      data: {
        eventType: 'BRIEF_IN_PROGRESS',
        actorUserId: ctx.userId,
        tenantId: ctx.tenantId,
        resourceType: 'ProjectBrief',
        resourceId: brief.id,
        metadata: { newStatus: 'IN_PROGRESS' }
      }
    })

    return updated
  })
}

export async function requestBriefClarification(ctx: StaffContext, briefId: string) {
  if (!ctx.permissions.includes('delivery.briefs.manage') && !ctx.permissions.includes('design.deliverables.create')) {
    throw new Error('Unauthorized')
  }

  return await prisma.$transaction(async (tx) => {
    const brief = await tx.projectBrief.findUnique({
      where: { id: briefId, tenantId: ctx.tenantId }
    })

    if (!brief) throw new Error('Not found')
    
    if (brief.status !== 'READY' && brief.status !== 'IN_PROGRESS') {
      throw new BriefStateError(`Cannot request clarification from status ${brief.status}`)
    }

    const updated = await tx.projectBrief.update({
      where: { id: briefId },
      data: {
        status: 'NEEDS_CLARIFICATION',
        updatedBy: ctx.userId
      }
    })

    await tx.auditEvent.create({
      data: {
        eventType: 'BRIEF_NEEDS_CLARIFICATION',
        actorUserId: ctx.userId,
        tenantId: ctx.tenantId,
        resourceType: 'ProjectBrief',
        resourceId: brief.id,
        metadata: { newStatus: 'NEEDS_CLARIFICATION' }
      }
    })

    return updated
  })
}
