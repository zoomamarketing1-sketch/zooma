import { prisma } from '@/lib/db/prisma'

export async function getStaffDashboardData(tenantId: string, userId: string) {
  const activeTasks = await prisma.task.findMany({
    where: { 
      status: { in: ['TODO', 'IN_PROGRESS'] }, 
      project: { tenantId }
    },
    take: 10,
    orderBy: { createdAt: 'asc' }
  })
  
  const pendingDeliverables = await prisma.designDeliverable.findMany({
    where: { tenantId, status: { in: ['DRAFT', 'IN_PROGRESS', 'CLIENT_CHANGES_REQUESTED', 'INTERNAL_CHANGES_REQUESTED'] }, primaryDesignerId: userId },
    take: 10,
    orderBy: { dueDate: 'asc' }
  })

  return { activeTasks, pendingDeliverables }
}

export async function getReviewDashboardData(tenantId: string) {
  const pendingReviews = await prisma.designDeliverable.findMany({
    where: { tenantId, status: 'INTERNAL_REVIEW' },
    include: { project: true, versions: { orderBy: { versionNumber: 'desc' }, take: 1 } },
    orderBy: { submittedInternallyAt: 'asc' }
  })

  return { pendingReviews }
}

export async function getClientDeliverables(tenantId: string) {
  const deliverables = await prisma.designDeliverable.findMany({
    where: { tenantId, clientVisible: true },
    include: { versions: { where: { clientVisibility: true }, orderBy: { versionNumber: 'desc' }, take: 1 } },
    orderBy: { publishedToClientAt: 'desc' }
  })

  return deliverables
}

export async function getDeliverableDetails(tenantId: string, deliverableId: string, isClient = false) {
  const deliverable = await prisma.designDeliverable.findUnique({
    where: { id: deliverableId, tenantId },
    include: {
      project: true,
      versions: {
        where: isClient ? { clientVisibility: true } : undefined,
        orderBy: { versionNumber: 'desc' }
      },
      feedback: {
        where: isClient ? { visibility: 'CLIENT_VISIBLE' } : undefined,
        orderBy: { createdAt: 'desc' }
      },
      revisions: {
        orderBy: { createdAt: 'desc' }
      }
    }
  })

  return deliverable
}
