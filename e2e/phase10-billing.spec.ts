import { test, expect } from '@playwright/test'
import { PrismaClient } from '@prisma/client'
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'

const prisma = new PrismaClient()

test.describe('Phase 10: Billing, Packages, Subscriptions & Invoices E2E', () => {
  let fixtures: any

  test.beforeAll(() => {
    const fixturePath = path.join(process.cwd(), '.storage', 'e2e-fixtures.json')
    fixtures = JSON.parse(fs.readFileSync(fixturePath, 'utf8'))
  })

  test.afterAll(async () => {
    await prisma.$disconnect()
  })

  test('Admin can navigate and inspect packages, subscriptions, usage, and invoices', async ({ page, context }) => {
    // 1. Resolve internal tenant present in the test database
    let internalTenant = await prisma.tenant.findFirst({ where: { kind: 'INTERNAL' } })
    if (!internalTenant) {
      internalTenant = await prisma.tenant.create({
        data: { name: 'Internal', slug: `int-billing-${Date.now()}`, kind: 'INTERNAL' }
      })
    }

    let superAdminRole = await prisma.role.findFirst({ where: { name: 'SUPER_ADMIN' } })
    if (!superAdminRole) {
      superAdminRole = await prisma.role.create({ data: { name: 'SUPER_ADMIN' } })
    }

    const admin = await prisma.user.create({
      data: { email: `billing_admin_${Date.now()}@ex.com`, name: 'Billing Admin' }
    })

    await prisma.membership.create({
      data: {
        userId: admin.id,
        tenantId: internalTenant.id,
        active: true,
        roles: { create: { roleId: superAdminRole.id } }
      }
    })

    // 2. Create session with MFA assurance
    const sessionToken = crypto.randomBytes(32).toString('base64url')
    const sessionId = crypto.createHash('sha256').update(sessionToken).digest('hex')
    await prisma.session.create({
      data: {
        id: sessionId,
        userId: admin.id,
        expiresAt: new Date(Date.now() + 86400000),
        mfaAssuranceExpiresAt: new Date(Date.now() + 86400000),
      }
    })

    // 3. Set cookie with explicit domain & path
    await context.addCookies([{
      name: 'zooma_session',
      value: sessionToken,
      domain: 'localhost',
      path: '/',
      httpOnly: true,
      sameSite: 'Lax',
      expires: Math.floor(Date.now() / 1000) + 86400
    }])

    // 4. Assert Admin Billing Pages
    await page.goto('/admin/packages')
    await expect(page.locator('h2')).toContainText('باقات الخدمات')

    await page.goto('/admin/subscriptions')
    await expect(page.locator('h2')).toContainText('اشتراكات العملاء')

    await page.goto('/admin/invoices')
    await expect(page.locator('h2')).toContainText('الفواتير والمطالبات المالية')

    // Cleanup
    await prisma.session.delete({ where: { id: sessionId } }).catch(() => {})
    await prisma.user.delete({ where: { id: admin.id } }).catch(() => {})
  })

  test('Client portal user can view their active packages, usage, subscriptions, and printable invoices', async ({ page }) => {
    await page.goto('/login')
    await page.fill('input[name="email"]', 'member_a@clienta.zooma.local')
    await page.fill('input[name="password"]', 'Password123!')
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL(/.*\/portal/)

    await page.goto('/portal/package')
    await expect(page.locator('h1')).toContainText('باقتي الحالية')

    await page.goto('/portal/usage')
    await expect(page.locator('h1')).toContainText('الاستهلاك والحدود')

    await page.goto('/portal/subscription')
    await expect(page.locator('h1')).toContainText('حالة العقد والاشتراك')

    await page.goto('/portal/invoices')
    await expect(page.locator('h1')).toContainText('الفواتير والمطالبات')
  })
})
