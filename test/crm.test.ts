import { describe, it, expect, beforeAll } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { createLead, qualifyLead, contactLead } from '@/modules/crm/application/lead-service'
import { createOpportunity, markOpportunityWon } from '@/modules/crm/application/opportunity-service'
import { createDraftQuote, acceptQuote } from '@/modules/crm/application/quote-service'
import { accrueCommission } from '@/modules/crm/application/commission-service'
import { convertWonDeal } from '@/modules/crm/application/conversion-service'

describe('CRM & Sales Domain Integration Tests', () => {
  let tenantId: string
  let agentId: string

  beforeAll(async () => {
    // Resolve/create tenant
    const tenant = await prisma.tenant.create({
      data: {
        name: `اختبار إدارة علاقات العملاء - ${Date.now()}`,
        slug: `crm-test-${Date.now()}`,
        kind: 'INTERNAL',
      },
    })
    tenantId = tenant.id

    // Resolve/create user/agent
    let user = await prisma.user.findFirst()
    if (!user) {
      user = await prisma.user.create({
        data: { email: `crm_agent_${Date.now()}@zooma.local`, name: 'CRM Test Agent' },
      })
    }
    agentId = user.id
  })

  it('should run full CRM workflow from Lead to Deal Conversion and Commission Accrual', async () => {
    const actorCtx = { userId: agentId }

    // 1. Create Lead
    const leadRes = await createLead(actorCtx, tenantId, {
      companyName: 'مؤسسة الفحص البرمجي التجريبية',
      contactName: 'أحمد تجربة',
      email: `test_lead_${Date.now()}@zooma.local`,
      phone: '+966500000000',
      source: 'OTHER',
      estimatedValueMinor: 1500000,
      currency: 'SAR',
    })

    expect(leadRes.duplicate).toBe(false)
    expect(leadRes.leadId).toBeDefined()
    const leadId = leadRes.leadId!

    // 2. Contact Lead
    await contactLead(actorCtx, leadId, 'الاتصال الأول للتأكد من الرغبة')

    // 3. Qualify Lead
    await qualifyLead(actorCtx, leadId, 'HIGH')

    const dbLead = await prisma.lead.findUnique({ where: { id: leadId } })
    expect(dbLead?.qualification).toBe('HIGH')
    expect(dbLead?.status).toBe('QUALIFYING')

    // 4. Create Opportunity from Lead
    const opp = await createOpportunity(actorCtx, {
      tenantId,
      leadId,
      title: 'صفقة ترخيص نظام المبيعات والتسويق الرقمي',
      estimatedValueMinor: 1500000,
    })

    expect(opp.id).toBeDefined()
    expect(opp.status).toBe('OPEN')

    // 5. Create Draft Quote
    const quote = await createDraftQuote(actorCtx, {
      tenantId,
      leadId,
      opportunityId: opp.id,
      lineItems: [
        {
          descriptionAr: 'رخصة النظام الأساسي السنوية',
          descriptionEn: 'Annual Core System License',
          quantity: 1,
          unitPriceMinor: 1500000,
        },
      ],
    })

    expect(quote.id).toBeDefined()
    expect(quote.currentVersionId).toBeDefined()

    const dbQuote = await prisma.quote.findUnique({
      where: { id: quote.id },
      include: { currentVersion: true },
    })
    expect(dbQuote?.status).toBe('DRAFT')
    expect(dbQuote?.currentVersion?.totalMinor).toBe(1500000)

    // Set Quote status to SENT (External Token Flow Simulator)
    await prisma.quote.update({
      where: { id: quote.id },
      data: { status: 'SENT' },
    })

    // 6. Accept Quote
    const acceptRes = await acceptQuote(
      quote.id,
      quote.currentVersionId!,
      'USER',
      agentId,
      `idemp-accept-${quote.id}`
    )
    expect(acceptRes.alreadyDecided).toBe(false)

    // 7. Mark Opportunity Won
    await markOpportunityWon(actorCtx, opp.id)

    const dbOpp = await prisma.opportunity.findUnique({ where: { id: opp.id } })
    expect(dbOpp?.status).toBe('WON')

    // 8. Accrue Commission
    const commRes = await accrueCommission(quote.id, agentId, tenantId, 15000)
    expect(commRes.alreadyAccrued).toBe(false)
    expect(commRes.accrual.amountMinor).toBe(15000)

    // 9. Convert Won Deal (transactional client creation)
    const companyName = `مؤسسة الفحص البرمجي التجريبية - ${Date.now()}`
    const convRes = (await convertWonDeal(actorCtx, {
      opportunityId: opp.id,
      quoteId: quote.id,
      idempotencyKey: `idemp-conv-${opp.id}`,
      companyName,
      contactEmail: `client_user_${Date.now()}@zooma.local`,
    })) as any

    expect(convRes.alreadyConverted).toBe(false)
    expect(convRes.clientTenantId).toBeDefined()
    expect(convRes.projectId).toBeDefined()

    const conversionRecord = await prisma.dealConversion.findUnique({
      where: { idempotencyKey: `idemp-conv-${opp.id}` },
    })
    expect(conversionRecord).toBeDefined()
    expect(conversionRecord?.clientTenantId).toBe(convRes.clientTenantId)
  })
})
