import { prisma } from '@/lib/db/prisma'

export class ClientProgressService {
  static async publishUpdate(tenantId: string, projectId: string, authorId: string, data: { title: string, summary: string, progressPercent?: number, milestoneId?: string }) {
    return prisma.$transaction(async (tx) => {
      const update = await tx.clientProgressUpdate.create({
        data: {
          tenantId,
          projectId,
          publishedById: authorId,
          title: data.title,
          summary: data.summary,
          progressPercent: data.progressPercent,
          milestoneId: data.milestoneId
        }
      })

      // Ensure milestone is marked active/completed depending on progress
      if (data.milestoneId && data.progressPercent === 100) {
        await tx.projectMilestone.update({
          where: { id: data.milestoneId },
          data: { status: 'COMPLETED', completedAt: new Date(), version: { increment: 1 } }
        })
      }

      // Also create an audit event and a notification outbox event for the client
      await tx.auditEvent.create({
        data: {
          eventType: 'CLIENT_PROGRESS_PUBLISHED',
          tenantId,
          actorUserId: authorId,
          resourceType: 'Project',
          resourceId: projectId,
          metadata: { updateId: update.id }
        }
      })

      return update
    })
  }

  static async requestClientAction(tenantId: string, projectId: string, authorId: string, data: { type: string, title: string, instructions: string, dueDate?: Date }) {
    return prisma.clientActionRequest.create({
      data: {
        tenantId,
        projectId,
        createdById: authorId,
        type: data.type,
        title: data.title,
        instructions: data.instructions,
        dueDate: data.dueDate
      }
    })
  }

  static async completeClientAction(tenantId: string, actionId: string, clientId: string, expectedVersion: number) {
    return prisma.clientActionRequest.update({
      where: { id: actionId, tenantId, version: expectedVersion },
      data: {
        status: 'COMPLETED',
        completedById: clientId,
        completedAt: new Date(),
        version: { increment: 1 }
      }
    })
  }
}
