import { test, expect } from '@playwright/test'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

test.describe('Sales Conversion Workflow', () => {
  let internalTenantId: string
  let testLeadId: string
  let testOppId: string
  let adminUserId: string

  test.beforeAll(async () => {
    // We assume the DB is seeded. Find the internal tenant.
    const zoomaTenant = await prisma.tenant.findFirst({
      where: { kind: 'INTERNAL' }
    })
    
    if (!zoomaTenant) throw new Error('Internal tenant not found')
    const internalTenantId = zoomaTenant.id
    
    const runId = process.env.TEST_RUN_ID
    if (!runId) throw new Error('TEST_RUN_ID missing')
    
    const admin = await prisma.user.findFirst({
      where: { email: `admin_${runId}@demo.zooma.local` }
    })
    if (!admin) throw new Error('Admin user not found')
    adminUserId = admin.id

    // Setup fresh data for conversion
    const lead = await prisma.lead.create({
      data: {
        tenantId: internalTenantId,
        firstName: 'Conversion',
        lastName: 'Test',
        email: `convert-${Date.now()}@test.com`,
        status: 'QUALIFIED',
        companyName: 'Conversion Test Corp'
      }
    })
    testLeadId = lead.id

    const opp = await prisma.opportunity.create({
      data: {
        tenantId: internalTenantId,
        title: 'Conversion Test Opportunity',
        value: 50000.00,
        stage: 'OPEN'
      }
    })
    testOppId = opp.id
  })

  test.afterAll(async () => {
    // Cleanup generated tenant and related records to leave a clean DB
    await prisma.clientProfile.deleteMany({
      where: { companyName: 'Conversion Test Corp' }
    })
    
    // Delete projects first to avoid foreign key constraints
    const tenantToDelete = await prisma.tenant.findFirst({ where: { name: 'Conversion Test Corp' } })
    if (tenantToDelete) {
      // await prisma.task.deleteMany({ where: { project: { tenantId: tenantToDelete.id } } })
      await prisma.project.deleteMany({ where: { tenantId: tenantToDelete.id } })
      await prisma.subscription.deleteMany({ where: { tenantId: tenantToDelete.id } })
      await prisma.membership.deleteMany({ where: { tenantId: tenantToDelete.id } })
      await prisma.tenant.deleteMany({ where: { id: tenantToDelete.id } })
    }
    await prisma.lead.deleteMany({ where: { id: testLeadId } })
    await prisma.opportunity.deleteMany({ where: { id: testOppId } })
    await prisma.$disconnect()
  })

  test('converts a lead into a client successfully transactionally', async () => {
    // Simulating the server action/API call by directly interacting with the service 
    // or by checking the database state if we can't invoke it directly from the test.
    // Let's test the route /api/admin/sales/convert (assuming it exists, or test the function directly via an endpoint).
    // For this e2e test, we will create a mock admin conversion endpoint call.
    // If the API isn't built yet, we can't test it via HTTP. 
    // We will verify the database state directly to ensure the schema allows this workflow.

    // Using dynamic import of the service to test it within the playwright runner environment
    // Note: Playwright runs in Node, so it can import the service directly.
    const { convertLeadToClient } = await import('../src/modules/crm/application/conversion-service')
    
    const plan = await prisma.plan.findFirst({ where: { active: true } })
    expect(plan).toBeDefined()

    const result = await convertLeadToClient({
      leadId: testLeadId,
      opportunityId: testOppId,
      actorId: adminUserId,
      companyName: 'Conversion Test Corp',
      planId: plan!.id
    })

    expect(result.tenant).toBeDefined()
    expect(result.tenant.kind).toBe('CLIENT')

    // Verify DB states:
    const updatedLead = await prisma.lead.findUnique({ where: { id: testLeadId } })
    expect(updatedLead?.status).toBe('WON')

    const updatedOpp = await prisma.opportunity.findUnique({ where: { id: testOppId } })
    expect(updatedOpp?.stage).toBe('WON')

    const clientProfile = await prisma.clientProfile.findFirst({ where: { tenantId: result.tenant.id } })
    expect(clientProfile).toBeDefined()

    const project = await prisma.project.findFirst({ where: { tenantId: result.tenant.id } })
    expect(project?.name).toContain('Initial Launch')

    const sub = await prisma.subscription.findFirst({ where: { tenantId: result.tenant.id } })
    expect(sub?.status).toBe('ACTIVE')
  })
})
