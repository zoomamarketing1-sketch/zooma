import { describe, it, expect, beforeAll } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import {
  getOperationalReport,
  getSalesReport,
  getFinancialReport,
  getAgentPerformanceReport
} from '@/modules/reporting/application/reporting-service'

describe('Reporting Service Integration Tests', () => {
  let userId: string
  let tenantId: string

  beforeAll(async () => {
    // Resolve/create tenant
    const tenant = await prisma.tenant.create({
      data: {
        name: `اختبار التقارير - ${Date.now()}`,
        slug: `report-test-${Date.now()}`,
        kind: 'INTERNAL',
      },
    })
    tenantId = tenant.id

    // Resolve/create user
    const user = await prisma.user.create({
      data: { email: `report_user_${Date.now()}@zooma.local`, name: 'Report Test User' },
    })
    userId = user.id

    // Create a membership to make the user appear as sales agent
    const role = await prisma.role.create({
      data: { name: `sales-agent-${Date.now()}` }
    })
    const membership = await prisma.membership.create({
      data: { userId: user.id, tenantId, active: true }
    })
    await prisma.membershipRole.create({
      data: { membershipId: membership.id, roleId: role.id }
    })

    // Seed dummy data
    await prisma.project.create({
      data: { tenantId, name: 'مشروع اختبار التقارير', status: 'ACTIVE' }
    })

    await prisma.ticket.create({
      data: { tenantId, subject: 'تذكرة اختبار التقارير', status: 'NEW', priority: 'HIGH' }
    })

    await prisma.lead.create({
      data: { tenantId, companyName: 'شركة اختبار التقارير', contactName: 'أحمد تقارير', status: 'NEW', source: 'WEBSITE', createdByUserId: userId }
    })

    await prisma.opportunity.create({
      data: { tenantId, title: 'فرصة اختبار التقارير', estimatedValueMinor: 500000, status: 'WON' }
    })

    await prisma.invoice.create({
      data: { tenantId, invoiceNumber: `INV-REPORT-${Date.now()}`, status: 'PAID', totalMinor: 100000 }
    })
  })

  it('should fetch operational reports successfully', async () => {
    const report = await getOperationalReport(tenantId)
    expect(report.projects.length).toBeGreaterThan(0)
    expect(report.tickets.length).toBeGreaterThan(0)
    expect(report.ticketsPriority.find(t => t.priority === 'HIGH')?.count).toBe(1)
  })

  it('should fetch sales reports successfully', async () => {
    const report = await getSalesReport(tenantId)
    expect(report.leads.find(l => l.status === 'NEW')?.count).toBe(1)
    expect(report.totalWonRevenueMinor).toBe(500000)
    expect(report.totalWonCount).toBe(1)
  })

  it('should fetch financial reports successfully', async () => {
    const report = await getFinancialReport(tenantId)
    expect(report.invoices.find(i => i.status === 'PAID')?.totalMinor).toBe(100000)
  })

  it('should fetch agent performance report successfully', async () => {
    const report = await getAgentPerformanceReport(tenantId)
    expect(report.length).toBeGreaterThan(0)
  })
})
