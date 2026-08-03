import { prisma } from '@/lib/db/prisma'

export class PlanningService {
  static async setAvailability(tenantId: string, userId: string, authorId: string, data: { start: Date, end: Date, status: string, capacityPercent: number, note?: string, noteVisibility?: string }) {
    return prisma.staffAvailability.create({
      data: {
        tenantId,
        userId,
        createdById: authorId,
        dateRangeStart: data.start,
        dateRangeEnd: data.end,
        status: data.status,
        capacityPercent: data.capacityPercent,
        note: data.note,
        noteVisibility: data.noteVisibility || 'PRIVATE'
      }
    })
  }

  static async getWorkload(tenantId: string, userId: string, start: Date, end: Date) {
    const tasks = await prisma.task.findMany({
      where: {
        tenantId,
        primaryAssigneeId: userId,
        status: { notIn: ['DONE', 'CANCELLED'] },
        OR: [
          { dueDate: { gte: start, lte: end } },
          { startDate: { gte: start, lte: end } }
        ]
      },
      include: { project: true }
    })

    const availabilities = await prisma.staffAvailability.findMany({
      where: {
        tenantId,
        userId,
        dateRangeStart: { lte: end },
        dateRangeEnd: { gte: start }
      }
    })

    return { tasks, availabilities }
  }
}
