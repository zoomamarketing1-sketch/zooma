import { prisma } from '@/lib/db/prisma'

type ActorCtx = { userId: string }

export async function accrueCommission(
  quoteId: string,
  agentId: string,
  tenantId: string,
  amountMinor: number,
  currency = 'SAR'
) {
  const idempotencyKey = `commission-quote-${quoteId}-agent-${agentId}`

  return await prisma.$transaction(async (tx) => {
    const existing = await tx.commissionAccrual.findUnique({ where: { idempotencyKey } })
    if (existing) return { accrual: existing, alreadyAccrued: true }

    const accrual = await tx.commissionAccrual.create({
      data: { tenantId, agentId, sourceType: 'QUOTE_ACCEPTED', sourceId: quoteId, amountMinor, currency, status: 'PENDING', idempotencyKey },
    })
    return { accrual, alreadyAccrued: false }
  })
}

export async function listAgentCommissions(agentId: string, tenantId: string, options: { page?: number; status?: string } = {}) {
  const pageSize = 20
  const page = options.page ?? 1
  const where = { agentId, tenantId, ...(options.status ? { status: options.status } : {}) }

  const [accruals, total] = await Promise.all([
    prisma.commissionAccrual.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: { adjustments: true },
    }),
    prisma.commissionAccrual.count({ where }),
  ])

  return { accruals, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

export async function listCommissions(tenantId: string, options: { page?: number; status?: string; agentId?: string } = {}) {
  const pageSize = 20
  const page = options.page ?? 1
  const where = {
    tenantId,
    ...(options.status ? { status: options.status } : {}),
    ...(options.agentId ? { agentId: options.agentId } : {}),
  }

  const [accruals, total] = await Promise.all([
    prisma.commissionAccrual.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: { agent: { select: { id: true, name: true, email: true } }, adjustments: true },
    }),
    prisma.commissionAccrual.count({ where }),
  ])

  const totalPendingMinor = accruals.filter(a => a.status === 'PENDING').reduce((s, a) => s + a.amountMinor, 0)
  const totalApprovedMinor = accruals.filter(a => a.status === 'APPROVED').reduce((s, a) => s + a.amountMinor, 0)
  const totalPaidMinor = accruals.filter(a => a.status === 'PAID').reduce((s, a) => s + a.amountMinor, 0)

  return { accruals, total, page, pageSize, totalPages: Math.ceil(total / pageSize), totalPendingMinor, totalApprovedMinor, totalPaidMinor }
}

export async function approveCommission(ctx: ActorCtx, accrualId: string) {
  const accrual = await prisma.commissionAccrual.findUnique({ where: { id: accrualId } })
  if (!accrual) throw new Error('Commission accrual not found')
  if (!['PENDING', 'EARNED'].includes(accrual.status)) throw new Error('Cannot approve in current state')
  await prisma.commissionAccrual.update({ where: { id: accrualId }, data: { status: 'APPROVED', approvedAt: new Date() } })
}

export async function adjustCommission(ctx: ActorCtx, accrualId: string, deltaMinor: number, reason: string) {
  const accrual = await prisma.commissionAccrual.findUnique({ where: { id: accrualId } })
  if (!accrual) throw new Error('Commission accrual not found')
  if (!['PENDING', 'EARNED', 'APPROVED'].includes(accrual.status)) throw new Error('Cannot adjust in current state')

  await prisma.$transaction(async (tx) => {
    await tx.commissionAdjustment.create({ data: { commissionAccrualId: accrualId, adjustedByUserId: ctx.userId, reason, deltaMinor } })
    await tx.commissionAccrual.update({ where: { id: accrualId }, data: { amountMinor: { increment: deltaMinor } } })
  })
}

export async function getSalesPerformanceSummary(tenantId: string, agentId: string, periodStart: Date, periodEnd: Date) {
  const [leadsAssigned, leadsContacted, qualified, opportunitiesWon, quotesAccepted, commissions] = await Promise.all([
    prisma.lead.count({ where: { tenantId, assignedAgentId: agentId, createdAt: { gte: periodStart, lte: periodEnd }, deletedAt: null } }),
    prisma.lead.count({ where: { tenantId, assignedAgentId: agentId, status: { in: ['CONTACTED', 'QUALIFYING', 'QUALIFIED', 'CONVERTED'] }, updatedAt: { gte: periodStart, lte: periodEnd } } }),
    prisma.lead.count({ where: { tenantId, assignedAgentId: agentId, status: { in: ['QUALIFIED', 'CONVERTED'] } } }),
    prisma.opportunity.findMany({ where: { tenantId, assignedAgentId: agentId, status: 'WON', wonAt: { gte: periodStart, lte: periodEnd } }, select: { estimatedValueMinor: true } }),
    prisma.quote.count({ where: { tenantId, assignedAgentId: agentId, status: 'ACCEPTED', acceptedAt: { gte: periodStart, lte: periodEnd } } }),
    prisma.commissionAccrual.findMany({ where: { tenantId, agentId, createdAt: { gte: periodStart, lte: periodEnd } }, select: { amountMinor: true, status: true } }),
  ])

  const revenueWonMinor = opportunitiesWon.reduce((s, o) => s + o.estimatedValueMinor, 0)
  const commissionPendingMinor = commissions.filter(c => c.status === 'PENDING').reduce((s, c) => s + c.amountMinor, 0)
  const commissionPaidMinor = commissions.filter(c => c.status === 'PAID').reduce((s, c) => s + c.amountMinor, 0)

  return { leadsAssigned, leadsContacted, qualified, opportunitiesWon: opportunitiesWon.length, quotesAccepted, revenueWonMinor, commissionPendingMinor, commissionPaidMinor }
}
