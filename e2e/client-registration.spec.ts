import { test, expect } from '@playwright/test'
import { PrismaClient } from '@prisma/client'
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'

const prisma = new PrismaClient()

const getOtpForEmail = (email: string) => {
  const secret = process.env.OTP_SECRET || 'fallback_secret'
  const hmac = crypto.createHmac('sha256', secret).update(email.toLowerCase().trim()).digest('hex')
  const baseDir = path.join(process.cwd(), '.storage', 'test-mail')
  if (!fs.existsSync(baseDir)) return null
  const runDirs = fs.readdirSync(baseDir)
  for (const runDir of runDirs) {
    const workerDirs = fs.readdirSync(path.join(baseDir, runDir))
    for (const workerDir of workerDirs) {
      const files = fs.readdirSync(path.join(baseDir, runDir, workerDir))
      for (const file of files) {
        if (file.endsWith('.json')) {
          const data = JSON.parse(fs.readFileSync(path.join(baseDir, runDir, workerDir, file), 'utf8'))
          if (data.recipientHmac === hmac && !data.consumed) {
            return { otp: data.otp, filePath: path.join(baseDir, runDir, workerDir, file) }
          }
        }
      }
    }
  }
  return null
}

test.describe('Client Registration', () => {
  test('Creates CLIENT tenant and CLIENT_OWNER membership exclusively', async ({ page }) => {
    const uniqueEmail = `test-client-${Date.now()}@test.zooma.local`

    await page.goto('/register')
    await page.fill('input[name="fullName"]', 'Test Client')
    await page.fill('input[name="businessName"]', 'Test Business')
    await page.fill('input[name="email"]', uniqueEmail)
    await page.fill('input[name="password"]', 'StrongPassw0rd!123')
    await page.check('input[name="termsAccepted"]')
    await page.click('button[type="submit"]')

    // Wait for OTP screen
    await expect(page.locator('h2')).toContainText('تحقق من بريدك الإلكتروني', { timeout: 30000 })

    // Retrieve OTP
    await expect.poll(async () => {
      await page.request.get('/api/internal/cron/outbox-processor', {
        headers: { Authorization: `Bearer ${process.env.CRON_SECRET || 'test_cron_secret'}` }
      })
      return getOtpForEmail(uniqueEmail)
    }, { timeout: 30000 }).toBeTruthy()
    const otpData = getOtpForEmail(uniqueEmail)
    if (fs.existsSync(otpData!.filePath)) fs.unlinkSync(otpData!.filePath)
    
    // Submit OTP
    await page.fill('input[name="otpCode"]', otpData!.otp)
    await page.click('button[type="submit"]')

    // Wait for redirect to portal (success)
    await expect(page).toHaveURL(/\/portal/, { timeout: 30000 })


    // Verify DB state
    const user = await prisma.user.findUnique({
      where: { email: uniqueEmail },
      include: {
        memberships: {
          include: {
            tenant: true,
            roles: { include: { role: true } }
          }
        }
      }
    })

    expect(user).not.toBeNull()
    expect(user!.memberships.length).toBe(1)
    
    const membership = user!.memberships[0]
    expect(membership.tenant.kind).toBe('CLIENT')
    expect(membership.roles.length).toBe(1)
    expect(membership.roles[0].role.name).toBe('CLIENT_OWNER')
    
    // Ensure no internal roles
    const internalRoles = ['SUPER_ADMIN', 'OPERATIONS_MANAGER', 'SALES_MANAGER', 'DEVELOPER_SUPPORT', 'DESIGNER', 'EMPLOYEE']
    expect(internalRoles.includes(membership.roles[0].role.name)).toBe(false)
  })
})
