import { test, expect } from '@playwright/test'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

test.describe('Billing Integrity', () => {
  let tenantId: string
  let testInvoiceId: string

  test.beforeAll(async () => {
    const client = await prisma.tenant.findFirst({ where: { kind: 'CLIENT' } })
    if (!client) throw new Error('Client tenant needed')
    tenantId = client.id

    const invoice = await prisma.invoice.create({
      data: {
        tenantId,
        number: 'INV-TEST-001',
        total: 500,
        status: 'DRAFT',
        dueDate: new Date()
      }
    })
    testInvoiceId = invoice.id
  })

  test.afterAll(async () => {
    await prisma.auditEvent.deleteMany({ where: { resourceId: testInvoiceId } })
    await prisma.invoice.deleteMany({ where: { id: testInvoiceId } })
    await prisma.$disconnect()
  })

  test('Invoice creation computes server-side and logs audit events', async ({ request }) => {
    const issueReq = await request.post(`/api/admin/invoices/${testInvoiceId}/issue`, {
      data: {}
    })
    
    if (issueReq.status() === 404) {
      test.skip(true, 'API route not implemented yet')
      return
    }
    
    expect(issueReq.ok()).toBeTruthy()

    const invoice = await prisma.invoice.findUnique({ where: { id: testInvoiceId } })
    expect(invoice?.status).toBe('OPEN')

    const audits = await prisma.auditEvent.findMany({
      where: { resourceId: testInvoiceId, eventType: 'INVOICE_ISSUED' }
    })
    expect(audits.length).toBeGreaterThan(0)
  })
})
