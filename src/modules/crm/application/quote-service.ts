import { prisma } from '@/lib/db/prisma'
import { createHash, randomBytes } from 'crypto'

type ActorCtx = { userId: string }

export async function generateQuoteNumber(): Promise<string> {
  const year = new Date().getFullYear()
  const scope = `Q-${year}`

  const result = await prisma.$transaction(async (tx) => {
    const seq = await tx.quoteSequence.upsert({
      where: { scope },
      update: { current: { increment: 1 } },
      create: { scope, current: 1 },
    })
    return seq.current
  })

  return `${scope}-${String(result).padStart(6, '0')}`
}

export type QuoteLineItemInput = {
  descriptionAr: string
  descriptionEn: string
  quantity: number
  unitPriceMinor: number
  discountMinor?: number
  taxPercent?: number
  sourceType?: string
  sourceId?: string
}

export async function createDraftQuote(
  ctx: ActorCtx,
  input: {
    tenantId: string
    leadId?: string
    opportunityId?: string
    currency?: string
    validUntil?: Date
    lineItems: QuoteLineItemInput[]
  }
) {
  const quoteNumber = await generateQuoteNumber()

  const lineItems = input.lineItems.map((item, i) => {
    const subtotalForLine = item.quantity * item.unitPriceMinor
    const discountMinor = item.discountMinor ?? 0
    const afterDiscount = subtotalForLine - discountMinor
    const taxMinor = item.taxPercent ? Math.round(afterDiscount * item.taxPercent / 100) : 0
    const totalMinor = afterDiscount + taxMinor
    return {
      descriptionAr: item.descriptionAr,
      descriptionEn: item.descriptionEn,
      quantity: item.quantity,
      unitPriceMinor: item.unitPriceMinor,
      discountMinor,
      taxMinor,
      totalMinor,
      sourceType: item.sourceType,
      sourceId: item.sourceId,
      position: i,
    }
  })

  const subtotalMinor = lineItems.reduce((s, l) => s + (l.quantity * l.unitPriceMinor - l.discountMinor), 0)
  const totalDiscountMinor = lineItems.reduce((s, l) => s + l.discountMinor, 0)
  const taxMinor = lineItems.reduce((s, l) => s + l.taxMinor, 0)
  const totalMinor = subtotalMinor + taxMinor

  return await prisma.$transaction(async (tx) => {
    const q = await tx.quote.create({
      data: {
        tenantId: input.tenantId,
        leadId: input.leadId,
        opportunityId: input.opportunityId,
        quoteNumber,
        status: 'DRAFT',
        currency: input.currency ?? 'SAR',
        validUntil: input.validUntil,
        assignedAgentId: ctx.userId,
        createdByUserId: ctx.userId,
      },
    })

    const version = await tx.quoteVersion.create({
      data: {
        quoteId: q.id,
        versionNumber: 1,
        subtotalMinor,
        discountMinor: totalDiscountMinor,
        taxMinor,
        totalMinor,
        currency: input.currency ?? 'SAR',
        validUntil: input.validUntil,
        createdByUserId: ctx.userId,
        lineItems: { create: lineItems },
      },
    })

    await tx.quote.update({ where: { id: q.id }, data: { currentVersionId: version.id } })

    return { ...q, currentVersionId: version.id }
  })
}

export async function reviseQuote(
  ctx: ActorCtx,
  quoteId: string,
  lineItems: QuoteLineItemInput[],
  validUntil?: Date
) {
  const quote = await prisma.quote.findUnique({ where: { id: quoteId }, include: { versions: { orderBy: { versionNumber: 'desc' }, take: 1 } } })
  if (!quote) throw new Error('Quote not found')
  if (!['DRAFT', 'INTERNAL_REVIEW'].includes(quote.status)) throw new Error('لا يمكن تعديل هذا العرض')

  const lastVersion = quote.versions[0]
  const nextVersionNumber = (lastVersion?.versionNumber ?? 0) + 1

  const processedLineItems = lineItems.map((item, i) => {
    const discountMinor = item.discountMinor ?? 0
    const afterDiscount = item.quantity * item.unitPriceMinor - discountMinor
    const taxMinor = item.taxPercent ? Math.round(afterDiscount * item.taxPercent / 100) : 0
    return { ...item, discountMinor, taxMinor, totalMinor: afterDiscount + taxMinor, position: i }
  })

  const subtotalMinor = processedLineItems.reduce((s, l) => s + (l.quantity * l.unitPriceMinor - l.discountMinor), 0)
  const totalDiscountMinor = processedLineItems.reduce((s, l) => s + l.discountMinor, 0)
  const taxMinor = processedLineItems.reduce((s, l) => s + l.taxMinor, 0)

  return await prisma.$transaction(async (tx) => {
    const version = await tx.quoteVersion.create({
      data: {
        quoteId,
        versionNumber: nextVersionNumber,
        subtotalMinor,
        discountMinor: totalDiscountMinor,
        taxMinor,
        totalMinor: subtotalMinor + taxMinor,
        currency: quote.currency,
        validUntil,
        supersedesVersionId: lastVersion?.id,
        createdByUserId: ctx.userId,
        lineItems: { create: processedLineItems.map(({ descriptionAr, descriptionEn, quantity, unitPriceMinor, discountMinor, taxMinor: tm, totalMinor, sourceType, sourceId, position }) => ({ descriptionAr, descriptionEn, quantity, unitPriceMinor, discountMinor, taxMinor: tm, totalMinor, sourceType, sourceId, position })) },
      },
    })
    await tx.quote.update({ where: { id: quoteId }, data: { currentVersionId: version.id, status: 'DRAFT' } })
    return version
  })
}

export async function sendQuote(ctx: ActorCtx, quoteId: string) {
  const quote = await prisma.quote.findUnique({ where: { id: quoteId }, include: { currentVersion: true } })
  if (!quote) throw new Error('Quote not found')
  if (!['DRAFT', 'INTERNAL_REVIEW', 'APPROVED_TO_SEND'].includes(quote.status)) {
    throw new Error('لا يمكن إرسال هذا العرض بالحالة الحالية')
  }

  const tokenRaw = randomBytes(32).toString('hex')
  const tokenHash = createHash('sha256').update(tokenRaw).digest('hex')
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

  await prisma.$transaction(async (tx) => {
    await tx.quote.update({ where: { id: quoteId }, data: { status: 'SENT', sentAt: new Date() } })
    await tx.quoteAccessToken.create({ data: { quoteId, quoteVersionId: quote.currentVersionId!, tokenHash, expiresAt } })
    if (quote.opportunityId) {
      await tx.leadActivity.create({
        data: { opportunityId: quote.opportunityId, type: 'QUOTE_SENT', summary: `تم إرسال عرض السعر ${quote.quoteNumber}`, createdByUserId: ctx.userId },
      })
    }
  })

  return { token: tokenRaw }
}

export async function acceptQuote(
  quoteId: string,
  quoteVersionId: string,
  actorType: 'USER' | 'EXTERNAL_TOKEN',
  actorId: string | undefined,
  idempotencyKey: string,
  comment?: string
) {
  return await prisma.$transaction(async (tx) => {
    const existingDecision = await tx.quoteDecision.findUnique({ where: { idempotencyKey } })
    if (existingDecision) return { decision: existingDecision, alreadyDecided: true }

    const quote = await tx.quote.findUnique({ where: { id: quoteId } })
    if (!quote) throw new Error('Quote not found')
    if (!['SENT', 'VIEWED'].includes(quote.status)) throw new Error('لا يمكن قبول هذا العرض')
    if (quote.currentVersionId !== quoteVersionId) throw new Error('إصدار العرض غير متطابق')
    if (quote.validUntil && quote.validUntil < new Date()) throw new Error('انتهت صلاحية العرض')

    const decision = await tx.quoteDecision.create({
      data: { quoteId, quoteVersionId, decision: 'ACCEPTED', decisionByActorType: actorType, decisionByActorId: actorId, comment, idempotencyKey },
    })
    await tx.quote.update({ where: { id: quoteId }, data: { status: 'ACCEPTED', acceptedAt: new Date() } })
    return { decision, alreadyDecided: false }
  })
}

export async function listQuotes(
  tenantId: string,
  options: { page?: number; status?: string; assignedAgentId?: string; assignedAgentIds?: string[] } = {}
) {
  const pageSize = 20
  const page = options.page ?? 1
  const where = {
    tenantId,
    ...(options.status ? { status: options.status } : {}),
    ...(options.assignedAgentId ? { assignedAgentId: options.assignedAgentId } : {}),
    ...(options.assignedAgentIds !== undefined ? { assignedAgentId: { in: options.assignedAgentIds } } : {}),
  }

  const [quotes, total] = await Promise.all([
    prisma.quote.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        lead: { select: { id: true, companyName: true } },
        opportunity: { select: { id: true, title: true } },
        assignedAgent: { select: { id: true, name: true } },
        currentVersion: { select: { id: true, totalMinor: true, versionNumber: true } },
      },
    }),
    prisma.quote.count({ where }),
  ])

  return { quotes, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

export async function getQuoteById(tenantId: string, quoteId: string) {
  return prisma.quote.findFirst({
    where: { id: quoteId, tenantId },
    include: {
      lead: { select: { id: true, companyName: true, contactName: true } },
      opportunity: { select: { id: true, title: true } },
      assignedAgent: { select: { id: true, name: true, email: true } },
      currentVersion: { include: { lineItems: { orderBy: { position: 'asc' } } } },
      versions: { orderBy: { versionNumber: 'desc' }, select: { id: true, versionNumber: true, totalMinor: true, createdAt: true } },
      decisions: { orderBy: { createdAt: 'desc' }, take: 5 },
    },
  })
}
