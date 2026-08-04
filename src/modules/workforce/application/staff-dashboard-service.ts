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
      ticket: { select: { id: true, subject: true, status: true } },
      conversation: { select: { id: true, subject: true, status: true } },
    },
    take: 50, // pagination limit
    orderBy: { updatedAt: 'desc' }
  })

  const projects = assignments.filter(a => a.project).map(a => a.project!)
  const tickets = assignments.filter(a => a.ticket).map(a => a.ticket!)
  const conversations = assignments.filter(a => a.conversation).map(a => a.conversation!)

  // Fetch notifications
  const notifications = await prisma.notification.findMany({
    where: { userId, readAt: null },
    take: 10,
    orderBy: { createdAt: 'desc' }
  })

  return {
    projects,
    tickets,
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
      ticket: { select: { id: true, subject: true, status: true } },
    },
    take: 50,
    orderBy: { updatedAt: 'desc' }
  })

  const projects = assignments.filter(a => a.project).map(a => a.project!)
  const tickets = assignments.filter(a => a.ticket).map(a => a.ticket!)

  return {
    projects,
    tickets,
  }
}
