import { PrismaClient, WorkAssignment, WorkAssignmentMember } from '@prisma/client'

type PrismaError = { code?: string }

export type SafeConflictResult = { type: 'CONFLICT'; message: string; version: number }
export type SuccessResult<T> = { type: 'SUCCESS'; data: T }
export type Result<T> = SuccessResult<T> | SafeConflictResult

export class AssignmentService {
  constructor(private prisma: PrismaClient) {}

  async createAssignment(params: {
    conversationId?: string;
    projectId?: string;
    taskId?: string;
    ticketId?: string;
    serviceRequestId?: string;
    source?: string;
    reason?: string;
    createdBy?: string;
  }): Promise<WorkAssignment> {
    return this.prisma.workAssignment.create({
      data: {
        conversationId: params.conversationId,
        projectId: params.projectId,
        taskId: params.taskId,
        ticketId: params.ticketId,
        serviceRequestId: params.serviceRequestId,
        source: params.source,
        reason: params.reason,
        createdBy: params.createdBy,
        version: 1,
      },
    })
  }

  async assignPrimary(params: {
    assignmentId: string;
    employeeId: string;
    assignedBy: string;
    expectedVersion: number;
  }): Promise<Result<{ assignment: WorkAssignment; member: WorkAssignmentMember }>> {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const assignment = await tx.workAssignment.findUnique({
          where: { id: params.assignmentId },
          include: { members: { where: { memberType: 'PRIMARY', endedAt: null } } }
        })

        if (!assignment) {
          throw new Error('Assignment not found')
        }

        if (assignment.version !== params.expectedVersion) {
          return { type: 'CONFLICT', message: 'Assignment was modified by another request', version: assignment.version }
        }

        const activePrimary = assignment.members[0]
        
        if (activePrimary) {
          await tx.workAssignmentMember.update({
            where: { id: activePrimary.id },
            data: {
              endedAt: new Date(),
              endedBy: params.assignedBy,
              endReason: 'REPLACED'
            }
          })
        }

        const existing = await tx.workAssignmentMember.findFirst({
          where: {
            assignmentId: params.assignmentId,
            employeeId: params.employeeId,
            endedAt: null
          }
        })
        if (existing && existing.memberType !== 'PRIMARY') {
          return { type: 'CONFLICT', message: 'Employee is already assigned to this work item', version: params.expectedVersion }
        }

        const newPrimary = await tx.workAssignmentMember.create({
          data: {
            assignmentId: params.assignmentId,
            employeeId: params.employeeId,
            memberType: 'PRIMARY',
            assignedBy: params.assignedBy,
          }
        })

        const updatedAssignment = await tx.workAssignment.update({
          where: { id: params.assignmentId },
          data: { version: { increment: 1 } }
        })

        return { type: 'SUCCESS', data: { assignment: updatedAssignment, member: newPrimary } }
      })
    } catch (e: unknown) {
      if ((e as PrismaError).code === 'P2002') {
        // Unique constraint violation (likely concurrency issue or already assigned)
        return { type: 'CONFLICT', message: 'Employee is already assigned to this work item', version: params.expectedVersion }
      }
      throw e;
    }
  }

  async addCollaborator(params: {
    assignmentId: string;
    employeeId: string;
    assignedBy: string;
  }): Promise<Result<WorkAssignmentMember>> {
    try {
      const existing = await this.prisma.workAssignmentMember.findFirst({
        where: {
          assignmentId: params.assignmentId,
          employeeId: params.employeeId,
          endedAt: null
        }
      })
      if (existing) {
        return { type: 'CONFLICT', message: 'Employee is already assigned to this work item', version: 0 }
      }

      const newCollab = await this.prisma.workAssignmentMember.create({
        data: {
          assignmentId: params.assignmentId,
          employeeId: params.employeeId,
          memberType: 'COLLABORATOR',
          assignedBy: params.assignedBy,
        }
      })
      return { type: 'SUCCESS', data: newCollab }
    } catch (e: unknown) {
      if ((e as PrismaError).code === 'P2002') {
        return { type: 'CONFLICT', message: 'Employee is already assigned to this work item', version: 0 }
      }
      throw e;
    }
  }
}
