import { prisma } from '@/lib/db/prisma'
import { z } from 'zod'

const VALID_TRANSITIONS: Record<string, string[]> = {
  NEW: ['CONTACTED', 'LOST'],
  CONTACTED: ['QUALIFYING', 'LOST'],
  QUALIFYING: ['QUALIFIED', 'UNQUALIFIED', 'LOST'],
  QUALIFIED: ['CONVERTED', 'LOST'],
  UNQUALIFIED: ['LOST', 'ARCHIVED'],
  LOST: ['CONTACTED', 'ARCHIVED'],
  CONVERTED: ['ARCHIVED'],
  ARCHIVED: [],
}

function assertTransition(current: string, next: string) {
  if (!VALID_TRANSITIONS[current]?.includes(next)) {
    throw new Error(`INVALID_TRANSITION: ${current} -> ${next}`)
  }
}

const normEmail = (email?: string | null) => email?.toLowerCase().trim() ?? null
const normPhone = (phone?: string | null) => phone?.replace(/[^0-9+]/g, '') ?? null

const CreateLeadSchema = z.object({
  companyName: z.string().min(1).max(200),
  contactName: z.string().min(1).max(200),
  email: z.string().email().optional().nullable(),
  phone: z.string().max(30).optional().nullable(),
  source: z.enum(['INSTAGRAM','FACEBOOK','WHATSAPP','WEBSITE','REFERRAL','OUTBOUND','EVENT','PARTNER','OTHER']).default('OTHER'),
  industry: z.string().max(100).optional().nullable(),
  city: z.string().max(100).optional().nullable(),
  country: z.string().max(100).optional().nullable(),
  estimatedValueMinor: z.number().int().min(0).max(99999999999).default(0),
  currency: z.string().length(3).default('SAR'),
  notes: z.string().max(5000).optional().nullable(),
})

type ActorCtx = { userId: string }

export async function createLead(ctx: ActorCtx, tenantId: string, input: z.infer<typeof CreateLeadSchema>) {
  const data = CreateLeadSchema.parse(input)
  const email = normEmail(data.email)
  const phone = normPhone(data.phone)

  if (email || phone) {
    const existingLead = await prisma.lead.findFirst({
      where: {
        tenantId,
        deletedAt: null,
        OR: [
          ...(email ? [{ email: { equals: email, mode: 'insensitive' as const } }] : []),
          ...(phone ? [{ phone }] : []),
        ],
      },
      select: { id: true },
    })
    if (existingLead) {
      return { leadId: null, duplicate: true, existingId: existingLead.id }
    }
  }

  const lead = await prisma.lead.create({
    data: {
      tenantId,
      companyName: data.companyName,
      contactName: data.contactName,
      email: email ?? undefined,
      phone: phone ?? undefined,
      source: data.source,
      industry: data.industry ?? undefined,
      city: data.city ?? undefined,
      country: data.country ?? undefined,
      estimatedValueMinor: data.estimatedValueMinor,
      currency: data.currency,
      notes: data.notes ?? undefined,
      status: 'NEW',
      createdByUserId: ctx.userId,
    },
  })

  await prisma.leadActivity.create({
    data: { leadId: lead.id, type: 'STATUS_CHANGE', summary: 'تم إنشاء العميل المحتمل', createdByUserId: ctx.userId },
  })

  return { leadId: lead.id, duplicate: false }
}

export async function assignLead(ctx: ActorCtx, leadId: string, agentId: string) {
  const lead = await prisma.lead.findUnique({ where: { id: leadId } })
  if (!lead) throw new Error('Lead not found')

  await prisma.$transaction(async (tx) => {
    await tx.leadAssignment.updateMany({ where: { leadId, active: true }, data: { active: false, unassignedAt: new Date() } })
    await tx.leadAssignment.create({ data: { leadId, assigneeId: agentId, assignedByUserId: ctx.userId, active: true } })
    await tx.lead.update({ where: { id: leadId }, data: { assignedAgentId: agentId } })
    await tx.leadActivity.create({ data: { leadId, type: 'ASSIGNMENT', summary: 'تم تعيين مندوب مبيعات للعميل المحتمل', createdByUserId: ctx.userId } })
  })
}

export async function contactLead(ctx: ActorCtx, leadId: string, summary: string) {
  const lead = await prisma.lead.findUnique({ where: { id: leadId } })
  if (!lead) throw new Error('Lead not found')

  await prisma.$transaction(async (tx) => {
    const update: Record<string, unknown> = { lastContactedAt: new Date() }
    if (lead.status === 'NEW') update.status = 'CONTACTED'
    await tx.lead.update({ where: { id: leadId }, data: update })
    await tx.leadActivity.create({ data: { leadId, type: 'CALL', summary: summary || 'تم التواصل مع العميل المحتمل', createdByUserId: ctx.userId } })
  })
}

export async function qualifyLead(ctx: ActorCtx, leadId: string, qualification: 'LOW' | 'MEDIUM' | 'HIGH', estimatedValueMinor?: number) {
  const lead = await prisma.lead.findUnique({ where: { id: leadId } })
  if (!lead) throw new Error('Lead not found')
  assertTransition(lead.status, 'QUALIFYING')

  await prisma.$transaction(async (tx) => {
    await tx.lead.update({ where: { id: leadId }, data: { status: 'QUALIFYING', qualification, ...(estimatedValueMinor !== undefined ? { estimatedValueMinor } : {}) } })
    await tx.leadActivity.create({ data: { leadId, type: 'STATUS_CHANGE', summary: `تأهيل العميل المحتمل — ${qualification}`, createdByUserId: ctx.userId } })
  })
}

export async function markLeadQualified(ctx: ActorCtx, leadId: string) {
  const lead = await prisma.lead.findUnique({ where: { id: leadId } })
  if (!lead) throw new Error('Lead not found')
  assertTransition(lead.status, 'QUALIFIED')

  await prisma.$transaction(async (tx) => {
    await tx.lead.update({ where: { id: leadId }, data: { status: 'QUALIFIED' } })
    await tx.leadActivity.create({ data: { leadId, type: 'STATUS_CHANGE', summary: 'العميل المحتمل مؤهل', createdByUserId: ctx.userId } })
  })
}

export async function disqualifyLead(ctx: ActorCtx, leadId: string, reason?: string) {
  const lead = await prisma.lead.findUnique({ where: { id: leadId } })
  if (!lead) throw new Error('Lead not found')
  assertTransition(lead.status, 'UNQUALIFIED')

  await prisma.$transaction(async (tx) => {
    await tx.lead.update({ where: { id: leadId }, data: { status: 'UNQUALIFIED' } })
    await tx.leadActivity.create({ data: { leadId, type: 'STATUS_CHANGE', summary: `عميل محتمل غير مؤهل${reason ? ': ' + reason : ''}`, createdByUserId: ctx.userId } })
  })
}

export async function markLeadLost(ctx: ActorCtx, leadId: string, reason: string) {
  const lead = await prisma.lead.findUnique({ where: { id: leadId } })
  if (!lead) throw new Error('Lead not found')
  assertTransition(lead.status, 'LOST')

  await prisma.$transaction(async (tx) => {
    await tx.lead.update({ where: { id: leadId }, data: { status: 'LOST', lostAt: new Date(), lostReason: reason } })
    await tx.leadActivity.create({ data: { leadId, type: 'STATUS_CHANGE', summary: `خسارة العميل المحتمل: ${reason}`, createdByUserId: ctx.userId } })
  })
}

export async function convertLeadToOpportunity(ctx: ActorCtx, leadId: string, title: string, estimatedValueMinor: number) {
  const lead = await prisma.lead.findUnique({ where: { id: leadId } })
  if (!lead) throw new Error('Lead not found')

  const opportunity = await prisma.$transaction(async (tx) => {
    const opp = await tx.opportunity.create({
      data: {
        tenantId: lead.tenantId,
        leadId,
        title,
        estimatedValueMinor,
        currency: lead.currency,
        assignedAgentId: lead.assignedAgentId,
        status: 'OPEN',
        probabilityPercent: 10,
      },
    })
    await tx.leadActivity.create({
      data: { leadId, type: 'STATUS_CHANGE', summary: 'تم تحويل العميل المحتمل إلى فرصة مبيعات', createdByUserId: ctx.userId },
    })
    return opp
  })

  return { opportunityId: opportunity.id }
}

export async function listLeads(
  tenantId: string,
  options: { page?: number; search?: string; status?: string; source?: string; qualification?: string; assignedAgentId?: string; assignedAgentIds?: string[] } = {}
) {
  const pageSize = 20
  const page = options.page ?? 1

  const where = {
    tenantId,
    deletedAt: null as null,
    ...(options.status ? { status: options.status } : {}),
    ...(options.source ? { source: options.source } : {}),
    ...(options.qualification ? { qualification: options.qualification } : {}),
    ...(options.assignedAgentId ? { assignedAgentId: options.assignedAgentId } : {}),
    ...(options.assignedAgentIds !== undefined ? { assignedAgentId: { in: options.assignedAgentIds } } : {}),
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
        assignedAgent: { select: { id: true, name: true, email: true } },
        _count: { select: { activities: true, followUps: true } },
      },
    }),
    prisma.lead.count({ where }),
  ])

  return { leads, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

export async function getLeadById(tenantId: string, leadId: string) {
  return prisma.lead.findFirst({
    where: { id: leadId, tenantId, deletedAt: null },
    include: {
      assignedAgent: { select: { id: true, name: true, email: true } },
      activities: { orderBy: { occurredAt: 'desc' }, take: 50, include: { createdByUser: { select: { name: true } } } },
      followUps: { orderBy: { scheduledAt: 'asc' }, take: 10 },
      opportunities: { orderBy: { createdAt: 'desc' }, take: 5 },
    },
  })
}
