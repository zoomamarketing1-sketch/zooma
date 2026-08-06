import { prisma } from '@/lib/db/prisma'

type ActorCtx = { userId: string }

type ClientMatchOutcome = 'CREATE_NEW_CLIENT' | 'LINK_EXISTING_CLIENT' | 'REQUIRE_ADMIN_REVIEW'

async function detectExistingClient(email?: string | null, companyName?: string): Promise<{ outcome: ClientMatchOutcome; tenantId?: string }> {
  if (!email && !companyName) return { outcome: 'CREATE_NEW_CLIENT' }

  if (email) {
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } })
    if (user) {
      const membership = await prisma.membership.findFirst({ where: { userId: user.id, tenant: { kind: 'CLIENT' } } })
      if (membership) return { outcome: 'LINK_EXISTING_CLIENT', tenantId: membership.tenantId }
    }
  }

  if (companyName) {
    const profile = await prisma.clientProfile.findFirst({ where: { companyName: { equals: companyName, mode: 'insensitive' } } })
    if (profile) return { outcome: 'REQUIRE_ADMIN_REVIEW', tenantId: profile.tenantId }
  }

  return { outcome: 'CREATE_NEW_CLIENT' }
}

export async function convertWonDeal(
  ctx: ActorCtx,
  input: {
    opportunityId: string
    quoteId?: string
    idempotencyKey: string
    companyName: string
    contactEmail?: string
    planId?: string
  }
) {
  const existingConversion = await prisma.dealConversion.findUnique({ where: { idempotencyKey: input.idempotencyKey } })
  if (existingConversion) return { conversion: existingConversion, alreadyConverted: true }

  const opp = await prisma.opportunity.findUnique({ where: { id: input.opportunityId } })
  if (!opp) throw new Error('Opportunity not found')
  if (opp.status !== 'WON') throw new Error('الفرصة يجب أن تكون بحالة WON للتحويل')

  const match = await detectExistingClient(input.contactEmail, input.companyName)
  if (match.outcome === 'REQUIRE_ADMIN_REVIEW') {
    throw new Error('REQUIRE_ADMIN_REVIEW: تطابق مشابه للعميل — يتطلب مراجعة المسؤول')
  }

  return await prisma.$transaction(async (tx) => {
    let clientTenantId: string

    if (match.outcome === 'LINK_EXISTING_CLIENT' && match.tenantId) {
      clientTenantId = match.tenantId
    } else {
      const baseSlug = input.companyName.toLowerCase().replace(/[^a-z0-9]/g, '-').slice(0, 40)
      let slug = baseSlug
      let attempt = 1
      while (await tx.tenant.findUnique({ where: { slug } })) {
        slug = `${baseSlug}-${attempt++}`
      }

      const clientTenant = await tx.tenant.create({ data: { name: input.companyName, slug, kind: 'CLIENT' } })
      clientTenantId = clientTenant.id

      await tx.clientProfile.create({ data: { tenantId: clientTenantId, companyName: input.companyName } })

      if (input.contactEmail) {
        let user = await tx.user.findUnique({ where: { email: input.contactEmail } })
        if (!user) user = await tx.user.create({ data: { email: input.contactEmail } })

        const ownerRole = await tx.role.findFirst({ where: { name: 'owner' } })
        const membership = await tx.membership.create({ data: { userId: user.id, tenantId: clientTenantId, active: true } })
        if (ownerRole) {
          await tx.membershipRole.create({ data: { membershipId: membership.id, roleId: ownerRole.id } })
        }
      }
    }

    const project = await tx.project.create({
      data: { tenantId: clientTenantId, name: `مشروع ${input.companyName}`, status: 'ACTIVE' },
    })

    let subscriptionId: string | undefined
    if (input.planId) {
      const plan = await tx.plan.findUnique({ where: { id: input.planId } })
      if (plan) {
        const sub = await tx.subscription.create({
          data: {
            tenantId: clientTenantId,
            planId: input.planId,
            status: 'ACTIVE',
            currentPeriodStart: new Date(),
            currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          },
        })
        subscriptionId = sub.id
      }
    }

    const conversion = await tx.dealConversion.create({
      data: {
        tenantId: opp.tenantId,
        leadId: opp.leadId,
        opportunityId: input.opportunityId,
        quoteId: input.quoteId,
        clientTenantId,
        projectId: project.id,
        subscriptionId,
        convertedByUserId: ctx.userId,
        idempotencyKey: input.idempotencyKey,
      },
    })

    await tx.auditEvent.create({
      data: {
        eventType: 'DEAL_CONVERTED',
        actorUserId: ctx.userId,
        tenantId: opp.tenantId,
        resourceType: 'Opportunity',
        resourceId: input.opportunityId,
        metadata: { clientTenantId, projectId: project.id, subscriptionId, conversionId: conversion.id },
      },
    })

    return { conversion, alreadyConverted: false, clientTenantId, projectId: project.id, subscriptionId }
  })
}
