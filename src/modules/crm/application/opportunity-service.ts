import { prisma } from '@/lib/db/prisma'

type ActorCtx = { userId: string }

const VALID_STATUS_TRANSITIONS: Record<string, string[]> = {
  OPEN: ['ON_HOLD', 'WON', 'LOST', 'CANCELLED'],
  ON_HOLD: ['OPEN', 'CANCELLED'],
  WON: [],
  LOST: [],
  CANCELLED: [],
}

function assertStatusTransition(current: string, next: string) {
  if (!VALID_STATUS_TRANSITIONS[current]?.includes(next)) {
    throw new Error(`INVALID_STATUS_TRANSITION: ${current} -> ${next}`)
  }
}

export async function createOpportunity(
  ctx: ActorCtx,
  input: {
    tenantId: string
    leadId?: string
    title: string
    description?: string
    estimatedValueMinor: number
    currency?: string
    assignedAgentId?: string
    pipelineStageId?: string
    expectedCloseDate?: Date
    probabilityPercent?: number
  }
) {
  const opp = await prisma.opportunity.create({
    data: {
      tenantId: input.tenantId,
      leadId: input.leadId,
      title: input.title,
      description: input.description,
      estimatedValueMinor: input.estimatedValueMinor,
      currency: input.currency ?? 'SAR',
      assignedAgentId: input.assignedAgentId,
      pipelineStageId: input.pipelineStageId,
      expectedCloseDate: input.expectedCloseDate,
      probabilityPercent: input.probabilityPercent ?? 10,
      status: 'OPEN',
    },
  })

  if (input.leadId) {
    await prisma.leadActivity.create({
      data: { leadId: input.leadId, opportunityId: opp.id, type: 'STATUS_CHANGE', summary: 'تم إنشاء فرصة مبيعات جديدة', createdByUserId: ctx.userId },
    })
  }

  return opp
}

export async function moveOpportunityStage(ctx: ActorCtx, opportunityId: string, pipelineStageId: string) {
  const opp = await prisma.opportunity.findUnique({ where: { id: opportunityId } })
  if (!opp) throw new Error('Opportunity not found')
  if (!['OPEN', 'ON_HOLD'].includes(opp.status)) throw new Error('لا يمكن نقل الفرصة بالحالة الحالية')

  const stage = await prisma.pipelineStage.findUnique({ where: { id: pipelineStageId } })
  if (!stage || !stage.active) throw new Error('Pipeline stage invalid')

  await prisma.$transaction(async (tx) => {
    await tx.opportunity.update({ where: { id: opportunityId }, data: { pipelineStageId, probabilityPercent: stage.probabilityPercent } })
    if (opp.leadId) {
      await tx.leadActivity.create({
        data: { leadId: opp.leadId, opportunityId, type: 'STATUS_CHANGE', summary: `نقل المرحلة إلى: ${stage.nameAr}`, createdByUserId: ctx.userId },
      })
    }
  })
}

export async function markOpportunityWon(ctx: ActorCtx, opportunityId: string) {
  const opp = await prisma.opportunity.findUnique({ where: { id: opportunityId } })
  if (!opp) throw new Error('Opportunity not found')
  assertStatusTransition(opp.status, 'WON')

  await prisma.$transaction(async (tx) => {
    await tx.opportunity.update({ where: { id: opportunityId }, data: { status: 'WON', wonAt: new Date(), probabilityPercent: 100 } })
    if (opp.leadId) {
      await tx.lead.update({ where: { id: opp.leadId }, data: { status: 'CONVERTED', convertedAt: new Date() } })
      await tx.leadActivity.create({ data: { leadId: opp.leadId, opportunityId, type: 'DEAL_WON', summary: 'تم الفوز بالصفقة', createdByUserId: ctx.userId } })
    }
  })
}

export async function markOpportunityLost(ctx: ActorCtx, opportunityId: string, reason: string) {
  const opp = await prisma.opportunity.findUnique({ where: { id: opportunityId } })
  if (!opp) throw new Error('Opportunity not found')
  assertStatusTransition(opp.status, 'LOST')

  await prisma.$transaction(async (tx) => {
    await tx.opportunity.update({ where: { id: opportunityId }, data: { status: 'LOST', lostAt: new Date(), lostReason: reason, probabilityPercent: 0 } })
    if (opp.leadId) {
      await tx.leadActivity.create({ data: { leadId: opp.leadId, opportunityId, type: 'DEAL_LOST', summary: `خسارة الصفقة: ${reason}`, createdByUserId: ctx.userId } })
    }
  })
}

export async function listOpportunities(
  tenantId: string,
  options: { page?: number; status?: string; assignedAgentId?: string; assignedAgentIds?: string[]; pipelineStageId?: string } = {}
) {
  const pageSize = 20
  const page = options.page ?? 1
  const where = {
    tenantId,
    ...(options.status ? { status: options.status } : {}),
    ...(options.assignedAgentId ? { assignedAgentId: options.assignedAgentId } : {}),
    ...(options.assignedAgentIds !== undefined ? { assignedAgentId: { in: options.assignedAgentIds } } : {}),
    ...(options.pipelineStageId ? { pipelineStageId: options.pipelineStageId } : {}),
  }

  const [opportunities, total] = await Promise.all([
    prisma.opportunity.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        lead: { select: { id: true, companyName: true, contactName: true } },
        assignedAgent: { select: { id: true, name: true } },
        pipelineStage: { select: { id: true, nameAr: true, nameEn: true, code: true } },
        _count: { select: { quotes: true, followUps: true } },
      },
    }),
    prisma.opportunity.count({ where }),
  ])

  return { opportunities, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

export async function getOpportunityById(tenantId: string, id: string) {
  return prisma.opportunity.findFirst({
    where: { id, tenantId },
    include: {
      lead: true,
      assignedAgent: { select: { id: true, name: true, email: true } },
      pipelineStage: true,
      quotes: { orderBy: { createdAt: 'desc' }, take: 10, select: { id: true, quoteNumber: true, status: true, createdAt: true } },
      followUps: { orderBy: { scheduledAt: 'asc' }, take: 10 },
      activities: { orderBy: { occurredAt: 'desc' }, take: 30, include: { createdByUser: { select: { name: true } } } },
      dealConversions: { take: 1 },
    },
  })
}

export async function listPipelineStages(tenantId: string) {
  return prisma.pipelineStage.findMany({
    where: { OR: [{ tenantId }, { tenantId: null }], active: true },
    orderBy: { position: 'asc' },
  })
}
