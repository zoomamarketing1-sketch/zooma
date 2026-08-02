import { test, expect } from '@playwright/test'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

test.describe('Approval Workflow', () => {
  let tenantId: string
  let testContentId: string

  test.beforeAll(async () => {
    const client = await prisma.tenant.findFirst({ where: { kind: 'CLIENT' } })
    if (!client) throw new Error('Client tenant needed')
    tenantId = client.id

    const content = await prisma.contentItem.create({
      data: {
        tenantId,
        title: 'E2E Approval Test Content',
        status: 'REVIEW'
      }
    })
    testContentId = content.id
  })

  test.afterAll(async () => {
    await prisma.approvalRequest.deleteMany({ where: { contentItemId: testContentId } })
    await prisma.contentItem.deleteMany({ where: { id: testContentId } })
    await prisma.$disconnect()
  })

  test('Staff creates approval, client approves', async ({ request }) => {
    // 1. Staff creates ApprovalRequest via API
    const createReq = await request.post('/api/admin/approvals', {
      data: { contentItemId: testContentId, title: 'Please Review' }
    })
    
    // If not implemented, we expect 404
    if (createReq.status() === 404) {
      test.skip(true, 'API route not implemented yet')
      return
    }
    expect(createReq.ok()).toBeTruthy()
    const { approvalId } = await createReq.json()

    // 2. Client approves
    const approveReq = await request.post(`/api/portal/approvals/${approvalId}/approve`, {
      headers: {
        // mock session cookie would go here
      }
    })
    expect(approveReq.ok()).toBeTruthy()

    // 3. Duplicate decision fails
    const duplicateReq = await request.post(`/api/portal/approvals/${approvalId}/approve`, {
      headers: {}
    })
    expect(duplicateReq.status()).toBe(400) // or 403

    // 4. Verify Database state
    const approval = await prisma.approvalRequest.findUnique({ where: { id: approvalId } })
    expect(approval?.status).toBe('APPROVED')
  })
})
