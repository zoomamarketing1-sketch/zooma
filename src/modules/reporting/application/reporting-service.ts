import { prisma } from '@/lib/db/prisma'

export interface OperationalReport {
  projects: { status: string; count: number }[]
  tickets: { status: string; count: number }[]
  ticketsPriority: { priority: string; count: number }[]
  approvals: { status: string; count: number }[]
  deliverablesCount: number
}

export async function getOperationalReport(tenantId: string): Promise<OperationalReport> {
  const [projectsData, ticketsData, ticketsPriorityData, approvalsData, deliverablesCount] = await Promise.all([
    prisma.project.groupBy({
      where: { tenantId },
      by: ['status'],
      _count: { id: true },
    }),
    prisma.ticket.groupBy({
      where: { tenantId, deletedAt: null },
      by: ['status'],
      _count: { id: true },
    }),
    prisma.ticket.groupBy({
      where: { tenantId, deletedAt: null },
      by: ['priority'],
      _count: { id: true },
    }),
    prisma.approvalRequest.groupBy({
      where: { tenantId },
      by: ['status'],
      _count: { id: true },
    }),
    prisma.designDeliverable.count({
      where: { tenantId }
    }),
  ])

  return {
    projects: projectsData.map(p => ({ status: p.status, count: p._count.id })),
    tickets: ticketsData.map(t => ({ status: t.status, count: t._count.id })),
    ticketsPriority: ticketsPriorityData.map(tp => ({ priority: tp.priority, count: tp._count.id })),
    approvals: approvalsData.map(a => ({ status: a.status, count: a._count.id })),
    deliverablesCount,
  }
}

export interface SalesReport {
  leads: { status: string; count: number }[]
  sources: { source: string; count: number }[]
  opportunities: { status: string; count: number }[]
  totalWonRevenueMinor: number
  totalWonCount: number
  quotes: { status: string; count: number }[]
  conversionRate: number
}

export async function getSalesReport(tenantId: string, options: { agentId?: string } = {}): Promise<SalesReport> {
  const whereScope = { tenantId, ...(options.agentId ? { assignedAgentId: options.agentId } : {}) }

  const [leadsData, sourcesData, oppsData, wonData, quotesData] = await Promise.all([
    prisma.lead.groupBy({
      where: { deletedAt: null, ...whereScope },
      by: ['status'],
      _count: { id: true },
    }),
    prisma.lead.groupBy({
      where: { deletedAt: null, ...whereScope },
      by: ['source'],
      _count: { id: true },
    }),
    prisma.opportunity.groupBy({
      where: whereScope,
      by: ['status'],
      _count: { id: true },
    }),
    prisma.opportunity.aggregate({
      where: { status: 'WON', ...whereScope },
      _sum: { estimatedValueMinor: true },
      _count: { id: true },
    }),
    prisma.quote.groupBy({
      where: whereScope,
      by: ['status'],
      _count: { id: true },
    }),
  ])

  // Conversion rate calculation
  const totalLeads = leadsData.reduce((acc, curr) => acc + curr._count.id, 0)
  const convertedLeads = leadsData.find(l => l.status === 'CONVERTED')?._count.id ?? 0
  const conversionRate = totalLeads > 0 ? parseFloat(((convertedLeads / totalLeads) * 100).toFixed(2)) : 0

  return {
    leads: leadsData.map(l => ({ status: l.status, count: l._count.id })),
    sources: sourcesData.map(s => ({ source: s.source, count: s._count.id })),
    opportunities: oppsData.map(o => ({ status: o.status, count: o._count.id })),
    totalWonRevenueMinor: wonData._sum.estimatedValueMinor ?? 0,
    totalWonCount: wonData._count.id,
    quotes: quotesData.map(q => ({ status: q.status, count: q._count.id })),
    conversionRate,
  }
}

export interface FinancialReport {
  invoices: { status: string; count: number; totalMinor: number }[]
  activeSubscriptionsCount: number
  estimatedMrrMinor: number
}

export async function getFinancialReport(tenantId: string): Promise<FinancialReport> {
  const [invoicesData, activeSubscriptionsCount, subs] = await Promise.all([
    prisma.invoice.groupBy({
      where: { tenantId },
      by: ['status'],
      _sum: { totalMinor: true },
      _count: { id: true },
    }),
    prisma.subscription.count({
      where: { tenantId, status: 'ACTIVE' },
    }),
    prisma.subscription.findMany({
      where: { tenantId, status: 'ACTIVE' },
      include: {
        plan: true,
        packageVersion: {
          include: {
            PackagePrice: true,
          },
        },
      },
    }),
  ])

  // MRR estimation
  let estimatedMrrMinor = 0
  for (const sub of subs) {
    if (sub.plan) {
      estimatedMrrMinor += Math.round(Number(sub.plan.price) * 100)
    } else if (sub.packageVersion && sub.packageVersion.PackagePrice) {
      const monthlyPrice = sub.packageVersion.PackagePrice.find(p => p.billingInterval === 'MONTHLY')
      if (monthlyPrice) {
        estimatedMrrMinor += monthlyPrice.basePriceMinor
      }
    }
  }

  return {
    invoices: invoicesData.map(i => ({
      status: i.status,
      count: i._count.id,
      totalMinor: i._sum.totalMinor ?? 0,
    })),
    activeSubscriptionsCount,
    estimatedMrrMinor,
  }
}

export interface AgentPerformance {
  id: string
  name: string | null
  email: string
  assignedLeadsCount: number
  convertedLeadsCount: number
  wonOpportunitiesCount: number
  wonOpportunitiesValueMinor: number
  commissionEarnedMinor: number
  commissionPendingMinor: number
}

export async function getAgentPerformanceReport(tenantId: string): Promise<AgentPerformance[]> {
  const agents = await prisma.user.findMany({
    where: {
      memberships: {
        some: {
          active: true,
          tenantId,
        },
      },
    },
    include: {
      assignedLeads: {
        where: { tenantId, deletedAt: null },
        select: { id: true, status: true },
      },
      assignedOpportunities: {
        where: { tenantId },
        select: { id: true, status: true, estimatedValueMinor: true },
      },
      commissionAccruals: {
        where: { tenantId },
        select: { id: true, amountMinor: true, status: true },
      },
    },
  })

  return agents.map(agent => {
    const assignedLeadsCount = agent.assignedLeads.length
    const convertedLeadsCount = agent.assignedLeads.filter(l => l.status === 'CONVERTED').length

    const wonOpps = agent.assignedOpportunities.filter(o => o.status === 'WON')
    const wonOpportunitiesCount = wonOpps.length
    const wonOpportunitiesValueMinor = wonOpps.reduce((acc, curr) => acc + curr.estimatedValueMinor, 0)

    const commissionEarnedMinor = agent.commissionAccruals
      .filter(c => c.status === 'APPROVED' || c.status === 'PAID')
      .reduce((acc, curr) => acc + curr.amountMinor, 0)

    const commissionPendingMinor = agent.commissionAccruals
      .filter(c => c.status === 'PENDING')
      .reduce((acc, curr) => acc + curr.amountMinor, 0)

    return {
      id: agent.id,
      name: agent.name,
      email: agent.email,
      assignedLeadsCount,
      convertedLeadsCount,
      wonOpportunitiesCount,
      wonOpportunitiesValueMinor,
      commissionEarnedMinor,
      commissionPendingMinor,
    }
  })
}
