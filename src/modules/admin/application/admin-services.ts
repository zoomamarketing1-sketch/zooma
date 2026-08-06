/**
 * Admin application services - thin service layer over Prisma.
 * All functions require an AdminContext to be passed in to ensure
 * authorization is always verified before data access.
 */
import { prisma } from "@/lib/db/prisma"
import type { AdminContext } from "@/modules/auth/application/admin-context"

// ─── Dashboard ────────────────────────────────────────────────────────────────

export async function getAdminDashboardMetrics(_ctx: AdminContext) {
  const [
    activeClientsCount,
    activeProjectsCount,
    pendingApprovalsCount,
    openTicketsCount,
    overdueInvoicesCount,
    recentAuditEvents,
  ] = await Promise.all([
    prisma.tenant.count({ where: { kind: 'CLIENT', memberships: { some: { active: true } } } }),
    prisma.project.count({ where: { status: 'ACTIVE' } }),
    prisma.approvalRequest.count({ where: { status: 'PENDING' } }),
    prisma.ticket.count({ where: { status: 'OPEN' } }),
    prisma.invoice.count({ where: { status: 'OVERDUE' } }),
    prisma.auditEvent.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: { actorUser: { select: { name: true, email: true } } },
    }),
  ])

  return {
    activeClientsCount,
    activeProjectsCount,
    pendingApprovalsCount,
    openTicketsCount,
    overdueInvoicesCount,
    recentAuditEvents,
  }
}

// ─── Clients ──────────────────────────────────────────────────────────────────

export async function getAdminClients(_ctx: AdminContext, page = 1, search?: string, _status?: string) {
  const pageSize = 20
  const where = {
    kind: 'CLIENT' as const,
    ...(search ? { name: { contains: search, mode: 'insensitive' as const } } : {}),
  }

  const [clients, total] = await Promise.all([
    prisma.tenant.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        memberships: { where: { active: true }, select: { id: true } },
        subscriptions: { where: { status: 'ACTIVE' }, include: { plan: true }, take: 1 },
        projects: { where: { status: 'ACTIVE' }, select: { id: true } },
      },
    }),
    prisma.tenant.count({ where }),
  ])

  return { clients, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

export async function getAdminClientById(_ctx: AdminContext, clientId: string) {
  return prisma.tenant.findFirst({
    where: { id: clientId, kind: 'CLIENT' },
    include: {
      memberships: {
        include: { user: { select: { name: true, email: true, createdAt: true } }, roles: { include: { role: true } } },
      },
      subscriptions: { include: { plan: true }, orderBy: { createdAt: 'desc' }, take: 1 },
      projects: { orderBy: { createdAt: 'desc' } },
      tickets: { where: { status: 'OPEN' }, take: 5 },
      invoices: { orderBy: { dueDate: 'desc' }, take: 5 },
    },
  })
}

// ─── Projects ─────────────────────────────────────────────────────────────────

export async function getAdminProjects(_ctx: AdminContext, page = 1, search?: string, status?: string) {
  const pageSize = 20
  const where = {
    ...(status ? { status } : {}),
    ...(search ? { name: { contains: search, mode: 'insensitive' as const } } : {}),
  }
  const [projects, total] = await Promise.all([
    prisma.project.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { updatedAt: 'desc' },
      include: {
        tenant: { select: { name: true, id: true } },
        
      },
    }),
    prisma.project.count({ where }),
  ])
  return { projects, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

export async function getAdminProjectById(_ctx: AdminContext, projectId: string, targetTenantId: string) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, tenantId: targetTenantId },
    include: {
      tenant: true,
      
    },
  })
  if (!project || project.tenantId !== targetTenantId) return null
  return project
}

// ─── Support ──────────────────────────────────────────────────────────────────

export async function getAdminTickets(_ctx: AdminContext, page = 1, status?: string, priority?: string) {
  const pageSize = 20
  const where = {
    ...(status ? { status } : {}),
    ...(priority ? { priority } : {}),
  }
  const [tickets, total] = await Promise.all([
    prisma.ticket.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: [{ status: 'asc' }, { updatedAt: 'desc' }],
      include: {
        tenant: { select: { name: true, id: true } },
        messages: { take: 1, orderBy: { createdAt: 'desc' } },
      },
    }),
    prisma.ticket.count({ where }),
  ])
  return { tickets, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

export async function getAdminTicketById(_ctx: AdminContext, ticketId: string, targetTenantId: string) {
  const ticket = await prisma.ticket.findFirst({
    where: { id: ticketId, tenantId: targetTenantId },
    include: {
      tenant: true,
      messages: {
        orderBy: { createdAt: 'asc' },
      },
    },
  })
  if (!ticket || ticket.tenantId !== targetTenantId) return null
  return ticket
}

// ─── Audit Events ─────────────────────────────────────────────────────────────

// Allowlisted fields only. No raw tokens, cookies, or secrets.
const AUDIT_SELECT = {
  id: true,
  eventType: true,
  createdAt: true,
  tenantId: true,
  actorUserId: true,
  actorUser: { select: { name: true, email: true } },
  resourceType: true,
  resourceId: true,
  success: true,
  ipAddress: true,
  userAgent: true,
}

export async function getAdminAuditEvents(_ctx: AdminContext, page = 1, tenantId?: string) {
  const pageSize = 50
  const where = tenantId ? { tenantId } : {}
  const [events, total] = await Promise.all([
    prisma.auditEvent.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      select: AUDIT_SELECT,
    }),
    prisma.auditEvent.count({ where }),
  ])
  return { events, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

// ─── Team ─────────────────────────────────────────────────────────────────────

export async function getAdminInternalTeam(ctx: AdminContext) {
  return prisma.membership.findMany({
    where: { tenantId: ctx.internalTenantId, active: true },
    include: {
      user: { select: { id: true, name: true, email: true, createdAt: true } },
      roles: { include: { role: { select: { name: true, description: true } } } },
    },
    orderBy: { createdAt: 'asc' },
  })
}

// ─── Subscriptions ────────────────────────────────────────────────────────────

export async function getAdminSubscriptions(_ctx: AdminContext, page = 1) {
  const pageSize = 20
  const [subs, total] = await Promise.all([
    prisma.subscription.findMany({
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        tenant: { select: { name: true, id: true } },
        plan: true,
      },
    }),
    prisma.subscription.count(),
  ])
  return { subs, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

// ─── Invoices ─────────────────────────────────────────────────────────────────

export async function getAdminInvoices(_ctx: AdminContext, page = 1, status?: string) {
  const pageSize = 20
  const where = status ? { status } : {}
  const [invoices, total] = await Promise.all([
    prisma.invoice.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { dueDate: 'desc' },
      include: {
        tenant: { select: { name: true, id: true } },
        lines: true,
      },
    }),
    prisma.invoice.count({ where }),
  ])
  return { invoices, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

// ─── CRM ──────────────────────────────────────────────────────────────────────

export async function getAdminLeads(_ctx: AdminContext, page = 1, options: { status?: string; search?: string } = {}) {
  const pageSize = 20
  const where = {
    deletedAt: null,
    ...(options.status ? { status: options.status } : {}),
    ...(options.search ? {
      OR: [
        { companyName: { contains: options.search, mode: 'insensitive' as const } },
        { contactName: { contains: options.search, mode: 'insensitive' as const } },
        { email: { contains: options.search, mode: 'insensitive' as const } },
      ]
    } : {}),
  }
  const [leads, total] = await Promise.all([
    prisma.lead.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        tenant: { select: { name: true } },
        assignedAgent: { select: { name: true } },
        _count: { select: { activities: true, opportunities: true } },
      },
    }),
    prisma.lead.count({ where }),
  ])
  return { leads, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

export async function getAdminOpportunities(_ctx: AdminContext, page = 1, options: { status?: string } = {}) {
  const pageSize = 20
  const where = { ...(options.status ? { status: options.status } : {}) }
  const [opportunities, total] = await Promise.all([
    prisma.opportunity.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        tenant: { select: { name: true } },
        lead: { select: { companyName: true, contactName: true } },
        assignedAgent: { select: { name: true } },
        pipelineStage: { select: { nameAr: true, code: true } },
      },
    }),
    prisma.opportunity.count({ where }),
  ])
  return { opportunities, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

export async function getAdminQuotes(_ctx: AdminContext, page = 1, options: { status?: string } = {}) {
  const pageSize = 20
  const where = { ...(options.status ? { status: options.status } : {}) }
  const [quotes, total] = await Promise.all([
    prisma.quote.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        tenant: { select: { name: true } },
        lead: { select: { companyName: true } },
        assignedAgent: { select: { name: true } },
        currentVersion: { select: { totalMinor: true, versionNumber: true } },
      },
    }),
    prisma.quote.count({ where }),
  ])
  return { quotes, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

// ─── Approvals ────────────────────────────────────────────────────────────────

export async function getAdminApprovals(_ctx: AdminContext, status?: string) {
  return prisma.approvalRequest.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: {
      tenant: { select: { name: true } },
      contentItem: { select: { title: true, status: true } },
      decisions: true,
    },
  })
}

// ─── Websites ─────────────────────────────────────────────────────────────────

export async function getAdminWebsites(_ctx: AdminContext, page = 1) {
  const pageSize = 20
  const [websites, total] = await Promise.all([
    prisma.website.findMany({
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { updatedAt: 'desc' },
      include: {
        tenant: { select: { name: true, id: true } },
        deployments: { take: 1, orderBy: { createdAt: 'desc' } },
      },
    }),
    prisma.website.count(),
  ])
  return { websites, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

// ─── Content ──────────────────────────────────────────────────────────────────

export async function getAdminContent(_ctx: AdminContext, page = 1, status?: string) {
  const pageSize = 20
  const where = status ? { status } : {}
  const [items, total] = await Promise.all([
    prisma.contentItem.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { updatedAt: 'desc' },
      include: { tenant: { select: { name: true } } },
    }),
    prisma.contentItem.count({ where }),
  ])
  return { items, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}
