import { prisma } from '@/lib/db/prisma'

export class HandoffService {
  static async requestHandoff(tenantId: string, fromUserId: string, workType: string, workId: string, toUserId: string | null) {
    const existing = await prisma.workHandoff.findFirst({
      where: { tenantId, workType, workId, status: 'REQUESTED' }
    })
    if (existing) throw new Error('Duplicate active handoff')

    return prisma.workHandoff.create({
      data: {
        tenantId,
        fromUserId,
        workType,
        workId,
        toUserId,
        status: 'REQUESTED'
      }
    })
  }

  static async acceptHandoff(tenantId: string, handoffId: string, toUserId: string, expectedVersion: number) {
    return prisma.$transaction(async (tx) => {
      const handoff = await tx.workHandoff.findUniqueOrThrow({ where: { id: handoffId, tenantId } })
      if (handoff.status !== 'REQUESTED') throw new Error('Handoff not requested')
      if (handoff.version !== expectedVersion) throw new Error('STALE_VERSION')

      if (handoff.toUserId && handoff.toUserId !== toUserId) {
        throw new Error('Not authorized to accept this handoff')
      }

      await tx.workHandoff.update({
        where: { id: handoffId },
        data: {
          status: 'ACCEPTED',
          toUserId,
          acceptedAt: new Date(),
          version: { increment: 1 }
        }
      })

      // Update actual canonical assignment based on workType
      if (handoff.workType === 'TASK') {
        const task = await tx.task.findUniqueOrThrow({ where: { id: handoff.workId } })
        
        await tx.workAssignment.updateMany({
          where: { taskId: task.id, status: 'ACTIVE' },
          data: { status: 'SUPERSEDED' }
        })

        const newAssignment = await tx.workAssignment.create({
          data: {
            taskId: task.id,
            status: 'ACTIVE',
            source: 'HANDOFF',
            reason: handoff.notes
          }
        })
        
        await tx.workAssignmentMember.create({
          data: {
            assignmentId: newAssignment.id,
            employeeId: toUserId,
            memberType: 'PRIMARY'
          }
        })
      }

      return handoff
    })
  }
}
