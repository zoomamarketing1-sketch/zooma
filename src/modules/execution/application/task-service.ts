import { prisma } from '@/lib/db/prisma'

export class TaskService {
  private static VALID_TRANSITIONS: Record<string, string[]> = {
    'BACKLOG': ['READY', 'CANCELLED'],
    'READY': ['IN_PROGRESS', 'BLOCKED', 'CANCELLED'],
    'IN_PROGRESS': ['REVIEW', 'DONE', 'BLOCKED', 'CANCELLED'],
    'BLOCKED': ['READY', 'IN_PROGRESS', 'CANCELLED'],
    'REVIEW': ['IN_PROGRESS', 'DONE', 'CANCELLED'],
    'DONE': ['REOPENED'],
    'REOPENED': ['IN_PROGRESS', 'CANCELLED'],
    'CANCELLED': []
  }

  static async createTask(tenantId: string, projectId: string, data: any) {
    return prisma.task.create({
      data: {
        tenantId,
        projectId,
        title: data.title,
        description: data.description,
        status: 'BACKLOG',
        priority: data.priority || 'NORMAL',
        dueDate: data.dueDate,
        estimatedEffort: data.estimatedEffort,
        primaryAssigneeId: data.primaryAssigneeId
      }
    })
  }

  static async updateStatus(tenantId: string, taskId: string, newStatus: string, expectedVersion: number) {
    const task = await prisma.task.findUniqueOrThrow({ where: { id: taskId, tenantId } })

    if (task.version !== expectedVersion) {
      throw new Error('STALE_VERSION')
    }

    const allowed = this.VALID_TRANSITIONS[task.status] || []
    if (!allowed.includes(newStatus)) {
      throw new Error(`Invalid transition from ${task.status} to ${newStatus}`)
    }

    if (newStatus === 'READY' || newStatus === 'IN_PROGRESS') {
      const blockers = await prisma.workBlocker.findMany({ where: { targetId: taskId, status: 'OPEN' } })
      if (blockers.length > 0) throw new Error('Cannot start blocked task')
      
      const deps = await prisma.taskDependency.findMany({ where: { taskId, type: 'BLOCKS' }, include: { dependsOn: true } })
      for (const d of deps) {
        if (d.dependsOn.status !== 'DONE' && d.dependsOn.status !== 'CANCELLED') {
          throw new Error('Dependencies not met')
        }
      }
    }

    return prisma.task.update({
      where: { id: taskId, version: expectedVersion },
      data: {
        status: newStatus,
        version: { increment: 1 },
        startDate: newStatus === 'IN_PROGRESS' && !task.startDate ? new Date() : undefined,
        completedDate: newStatus === 'DONE' ? new Date() : undefined,
      }
    })
  }

  static async addDependency(tenantId: string, taskId: string, dependsOnId: string, type: string) {
    if (taskId === dependsOnId) throw new Error('Cannot depend on self')
    
    const cycle = await this.detectCycle(dependsOnId, taskId)
    if (cycle) throw new Error('Circular dependency detected')

    return prisma.taskDependency.create({
      data: {
        taskId,
        dependsOnId,
        type
      }
    })
  }

  private static async detectCycle(startId: string, targetId: string, visited = new Set<string>()): Promise<boolean> {
    if (startId === targetId) return true
    if (visited.has(startId)) return false
    visited.add(startId)

    const deps = await prisma.taskDependency.findMany({ where: { taskId: startId } })
    for (const d of deps) {
      if (await this.detectCycle(d.dependsOnId, targetId, visited)) return true
    }
    return false
  }
}
