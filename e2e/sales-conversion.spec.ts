import { test, expect } from '@playwright/test'
import { PrismaClient } from '@prisma/client'
import { convertWonDeal } from '../src/modules/crm/application/conversion-service'

const prisma = new PrismaClient()

test.describe('Sales Conversion Workflow', () => {
  let internalTenantId: string
  let testLeadId: string
  let testOppId: string
  let adminUserId: string

  test.beforeAll(async () => {
    const zoomaTenant = await prisma.tenant.findFirst({ where: { kind: 'INTERNAL' } })
    if (!zoomaTenant) throw new Error('Internal tenant not found')
    internalTenantId = zoomaTenant.id

    const runId = process.env.TEST_RUN_ID || `test-${Date.now()}`
    
    // Find or create admin user for test
    let admin = await prisma.user.findFirst({ where: { email: { startsWith: 'admin' } } })
    if (!admin) {
      admin = await prisma.user.create({
        data: { email: `admin_${runId}@demo.zooma.local`, name: 'Admin E2E User' }
      })
    }
    adminUserId = admin.id

    // Setup lead
    const lead = await prisma.lead.create({
      data: {
        tenantId: internalTenantId,
        contactName: 'E2E Conversion Contact',
        email: `convert-e2e-${Date.now()}@test.com`,
        status: 'QUALIFIED',
        companyName: 'E2E Conversion Corp'
      }
    })
    testLeadId = lead.id

    // Setup opp
    const opp = await prisma.opportunity.create({
      data: {
        tenantId: internalTenantId,
        title: 'E2E Opportunity',
        estimatedValueMinor: 5000000,
        status: 'WON'
      }
    })
    testOppId = opp.id
  })

  test.afterAll(async () => {
    // Clean up
    await prisma.clientProfile.deleteMany({ where: { companyName: 'E2E Conversion Corp' } })
    const tenantToDelete = await prisma.tenant.findFirst({ where: { name: 'E2E Conversion Corp' } })
    if (tenantToDelete) {
      await prisma.project.deleteMany({ where: { tenantId: tenantToDelete.id } })
      await prisma.subscription.deleteMany({ where: { tenantId: tenantToDelete.id } })
      await prisma.membership.deleteMany({ where: { tenantId: tenantToDelete.id } })
      await prisma.tenant.deleteMany({ where: { id: tenantToDelete.id } })
    }
    await prisma.lead.deleteMany({ where: { id: testLeadId } })
    await prisma.opportunity.deleteMany({ where: { id: testOppId } })
    await prisma.$disconnect()
  })

  test('converts a won deal transactionally', async () => {
    const plan = await prisma.plan.findFirst({ where: { active: true } })
    
    const result = (await convertWonDeal({ userId: adminUserId }, {
      opportunityId: testOppId,
      idempotencyKey: `e2e-conv-${testOppId}`,
      companyName: 'E2E Conversion Corp',
      contactEmail: `client-e2e-${Date.now()}@test.com`,
      planId: plan?.id
    })) as any

    expect(result.clientTenantId).toBeDefined()
    expect(result.projectId).toBeDefined()

    const dbOpp = await prisma.opportunity.findUnique({ where: { id: testOppId } })
    expect(dbOpp?.status).toBe('WON')
  })
})
