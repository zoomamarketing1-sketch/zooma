import { test, expect } from '@playwright/test'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

test.describe('Public to CRM', () => {
  // let internalTenantId: string
  // let adminUserId: string

  test.beforeAll(async () => {
    // Setup
    const _zoomaTenant = await prisma.tenant.findFirst({ where: { kind: 'INTERNAL' } })
    // internalTenantId = zoomaTenant!.id
    
    // Clear leads created by this test
    await prisma.lead.deleteMany({ where: { email: { startsWith: 'e2e-book-' } } })
  })

  test.afterAll(async () => {
    await prisma.lead.deleteMany({ where: { email: { startsWith: 'e2e-book-' } } })
    await prisma.$disconnect()
  })

  test('Submit the real /book form and verify Lead is persisted', async ({ page }) => {
    const testEmail = `e2e-book-${Date.now()}@test.com`
    
    // 1. Submit the real /book form
    await page.goto('http://localhost:3000/book')
    
    await page.fill('input[name="name"]', 'E2E Test User')
    await page.fill('input[name="businessName"]', 'E2E Corp')
    await page.fill('input[name="phone"]', '0500000000')
    await page.fill('input[name="email"]', testEmail)
    await page.selectOption('select[name="category"]', { index: 1 })
    await page.fill('textarea[name="challenge"]', 'We need a test.')
    
    // Note: honeypot is empty by default
    
    await Promise.all([
      page.waitForResponse(res => res.url().includes('/book')),
      page.click('button[type="submit"]')
    ])

    // Confirm user receives a safe result
    await expect(page.getByRole('heading', { name: 'تم استلام طلبك بنجاح' })).toBeVisible()

    // 2. Verify exactly one Lead is persisted in DB
    const leads = await prisma.lead.findMany({ where: { email: testEmail } })
    expect(leads.length).toBe(1)
    expect(leads[0].contactName).toBe('E2E Test User')

    // 3. Confirm filled honeypot creates no Lead
    const honeypotEmail = `e2e-book-bot-${Date.now()}@test.com`
    await page.goto('http://localhost:3000/book')
    await page.fill('input[name="name"]', 'Bot')
    await page.fill('input[name="businessName"]', 'Bot Corp')
    await page.fill('input[name="phone"]', '0500000000')
    await page.fill('input[name="email"]', honeypotEmail)
    await page.selectOption('select[name="category"]', { index: 1 })
    await page.fill('textarea[name="challenge"]', 'Bot challenge')
    
    // Fill the hidden honeypot field
    await page.evaluate(() => {
      const el = document.querySelector('input[name="_website_url"]') as HTMLInputElement
      if (el) el.value = 'http://spam.com'
    })

    await Promise.all([
      page.waitForResponse(res => res.url().includes('/book')),
      page.click('button[type="submit"]')
    ])

    // Bot gets a generic/safe error but lead isn't created
    await expect(page.locator('text=حدث خطأ')).toBeVisible()
    
    const botLeads = await prisma.lead.findMany({ where: { email: honeypotEmail } })
    expect(botLeads.length).toBe(0)
  })
})
