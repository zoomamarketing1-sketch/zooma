import { prisma } from '@/lib/db/prisma'

type ActorCtx = { userId: string }

export async function createSalesTask(
  ctx: ActorCtx,
  input: {
    tenantId: string
    leadId?: string
    opportunityId?: string
    title: string
    description?: string
    priority?: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT'
    assignedUserId?: string
    dueAt?: Date
  }
) {
  return prisma.salesTask.create({
    data: {
      tenantId: input.tenantId,
      leadId: input.leadId,
      opportunityId: input.opportunityId,
      title: input.title,
      description: input.description,
      priority: input.priority ?? 'NORMAL',
      status: 'TODO',
      assignedUserId: input.assignedUserId ?? ctx.userId,
      dueAt: input.dueAt,
      createdByUserId: ctx.userId,
    },
  })
}

export async function updateSalesTaskStatus(
  ctx: ActorCtx,
  taskId: string,
  status: 'TODO' | 'IN_PROGRESS' | 'BLOCKED' | 'COMPLETED' | 'CANCELLED'
) {
  const task = await prisma.salesTask.findUnique({ where: { id: taskId } })
  if (!task) throw new Error('Task not found')

  return prisma.salesTask.update({
    where: { id: taskId },
    data: {
      status,
      completedAt: status === 'COMPLETED' ? new Date() : undefined,
    },
  })
}

export async function listSalesTasks(
  tenantId: string,
  options: { assignedUserId?: string; status?: string; page?: number } = {}
) {
  const pageSize = 20
  const page = options.page ?? 1
  const where = {
    tenantId,
    ...(options.assignedUserId ? { assignedUserId: options.assignedUserId } : {}),
    ...(options.status ? { status: options.status } : {}),
  }

  const [tasks, total] = await Promise.all([
    prisma.salesTask.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { dueAt: 'asc' },
      include: {
        lead: { select: { id: true, companyName: true } },
        opportunity: { select: { id: true, title: true } },
      },
    }),
    prisma.salesTask.count({ where }),
  ])

  return { tasks, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}
