import { prisma } from '@/lib/db/prisma'

export async function getStaffDashboard(userId: string) {
  // Fetch assignments where this user is an employee
  const assignments = await prisma.workAssignment.findMany({
    where: {
      status: 'ACTIVE',
      members: {
        some: {
          employeeId: userId,
          endedAt: null
        }
      }
    },
    include: {
      project: { select: { id: true, name: true, status: true, tenant: { select: { name: true } } } },
      task: { select: { id: true, title: true, status: true, projectId: true } },
      conversation: { select: { id: true, subject: true, status: true } },
    },
    take: 50, // pagination limit
    orderBy: { updatedAt: 'desc' }
  })

  const projects = assignments.filter(a => a.project).map(a => a.project!)
  const tasks = assignments.filter(a => a.task).map(a => a.task!)
  const conversations = assignments.filter(a => a.conversation).map(a => a.conversation!)

  // Fetch notifications
  const notifications = await prisma.notification.findMany({
    where: { userId, readAt: null },
    take: 10,
    orderBy: { createdAt: 'desc' }
  })

  return {
    projects,
    tasks,
    conversations,
    notifications,
  }
}

export async function getDesignerDashboard(userId: string) {
  // Similar to staff dashboard but tailored for designers
  const assignments = await prisma.workAssignment.findMany({
    where: {
      status: 'ACTIVE',
      members: {
        some: {
          employeeId: userId,
          endedAt: null
        }
      }
    },
    include: {
      project: { select: { id: true, name: true, status: true, tenant: { select: { name: true } } } },
      task: { select: { id: true, title: true, status: true, projectId: true } },
    },
    take: 50,
    orderBy: { updatedAt: 'desc' }
  })

  const projects = assignments.filter(a => a.project).map(a => a.project!)
  const tasks = assignments.filter(a => a.task).map(a => a.task!)

  return {
    projects,
    tasks,
  }
}
