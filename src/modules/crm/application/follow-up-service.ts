import { prisma } from '@/lib/db/prisma'

type ActorCtx = { userId: string }

export async function scheduleFollowUp(
  ctx: ActorCtx,
  input: {
    leadId?: string
    opportunityId?: string
    assignedUserId?: string
    type: 'CALL' | 'EMAIL' | 'WHATSAPP' | 'MEETING' | 'OTHER'
    scheduledAt: Date
    notes?: string
  }
) {
  const followUp = await prisma.followUp.create({
    data: {
      leadId: input.leadId,
      opportunityId: input.opportunityId,
      assignedUserId: input.assignedUserId ?? ctx.userId,
      type: input.type,
      scheduledAt: input.scheduledAt,
      notes: input.notes,
      status: 'SCHEDULED',
      createdByUserId: ctx.userId,
    },
  })

  if (input.leadId) {
    await prisma.leadActivity.create({
      data: {
        leadId: input.leadId,
        type: 'FOLLOW_UP',
        summary: `تم جدولة متابعة جديدة (${input.type}) في ${input.scheduledAt.toLocaleDateString('ar-SA')}`,
        createdByUserId: ctx.userId,
      },
    })
  }

  return followUp
}

export async function completeFollowUp(
  ctx: ActorCtx,
  followUpId: string,
  outcome: string,
  notes?: string
) {
  const followUp = await prisma.followUp.findUnique({ where: { id: followUpId } })
  if (!followUp) throw new Error('Follow-up not found')

  return await prisma.$transaction(async (tx) => {
    const updated = await tx.followUp.update({
      where: { id: followUpId },
      data: { status: 'COMPLETED', completedAt: new Date(), outcome, notes: notes ?? followUp.notes },
    })

    if (followUp.leadId) {
      await tx.leadActivity.create({
        data: {
          leadId: followUp.leadId,
          type: 'FOLLOW_UP',
          summary: `اكتملت المتابعة: ${outcome}`,
          createdByUserId: ctx.userId,
        },
      })
    }

    return updated
  })
}

export async function listFollowUps(
  userId: string,
  options: { status?: string; page?: number } = {}
) {
  const pageSize = 20
  const page = options.page ?? 1
  const where = {
    assignedUserId: userId,
    ...(options.status ? { status: options.status } : {}),
  }

  const [followUps, total] = await Promise.all([
    prisma.followUp.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { scheduledAt: 'asc' },
      include: {
        lead: { select: { id: true, companyName: true, contactName: true } },
        opportunity: { select: { id: true, title: true } },
      },
    }),
    prisma.followUp.count({ where }),
  ])

  return { followUps, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}
