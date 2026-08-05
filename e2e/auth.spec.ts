import { test, expect } from '@playwright/test'
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'

test.describe('Phase 6A: Identity & Authentication E2E', () => {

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

  test.afterEach(async () => {
    // We do not wipe the whole directory here to avoid race conditions with parallel tests, 
    // but the test will mark OTPs as consumed by deleting them explicitly when read if needed,
    // or we can just leave them as they have unique HMACs per test via email suffix.
  })

  test('Registration Flow with OTP and Security Block', async ({ page }) => {
    const randomSuffix = Date.now()
    const email = `e2e_register_${randomSuffix}@zooma.local`

    // 1. Visit Register Page
    await page.goto('/register')
    await expect(page.locator('h2')).toContainText('إنشاء حساب جديد')

    // 2. Submit Form
    await page.fill('input[name="fullName"]', 'E2E User')
    await page.fill('input[name="businessName"]', 'E2E Business')
    await page.fill('input[name="email"]', email)
    await page.fill('input[name="password"]', 'StrongE2EPassword123!')
    await page.check('input[name="termsAccepted"]')
    
    await page.click('button[type="submit"]')

    // 3. Wait for OTP challenge screen
    await expect(page.locator('h2')).toContainText('تحقق من بريدك الإلكتروني', { timeout: 30000 })

    // 4. Retrieve OTP from test boundary
    await expect.poll(async () => {
      await page.request.get('/api/internal/cron/outbox-processor', {
        headers: { Authorization: `Bearer ${process.env.CRON_SECRET || 'test_cron_secret'}` }
      })
      return getOtpForEmail(email)
    }, { timeout: 30000 }).toBeTruthy()
    const otpData = getOtpForEmail(email)
    const otp = otpData!.otp
    
    // consume it so we don't read it again
    if (fs.existsSync(otpData!.filePath)) fs.unlinkSync(otpData!.filePath)

    expect(otp).toMatch(/^\d{6}$/)

    // 5. Submit OTP
    await page.fill('input[name="otpCode"]', otp)
    await page.click('button[type="submit"]')

    // 6. Should redirect to portal
    await expect(page).toHaveURL(/\/portal/, { timeout: 30000 })
  })

  test('Forgot Password Flow with OTP', async ({ page }) => {
    const randomSuffix = Date.now()
    const email = `e2e_forgot_${randomSuffix}@zooma.local`

    // Register first via UI to have an existing user
    await page.goto('/register')
    await page.fill('input[name="fullName"]', 'Forgot Tester')
    await page.fill('input[name="businessName"]', 'Forgot Inc')
    await page.fill('input[name="email"]', email)
    await page.fill('input[name="password"]', 'InitialPassword123!')
    await page.check('input[name="termsAccepted"]')
    await page.click('button[type="submit"]')
    
    // Wait for OTP
    await expect.poll(async () => {
      await page.request.get('/api/internal/cron/outbox-processor', {
        headers: { Authorization: `Bearer ${process.env.CRON_SECRET || 'test_cron_secret'}` }
      })
      return getOtpForEmail(email)
    }, { timeout: 30000 }).toBeTruthy()
    const regOtpData = getOtpForEmail(email)
    await page.fill('input[name="otpCode"]', regOtpData!.otp)
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL(/\/portal/, { timeout: 30000 })
    
    if (fs.existsSync(regOtpData!.filePath)) fs.unlinkSync(regOtpData!.filePath)

    // Clear cookies to simulate unauthenticated user for password reset
    await page.context().clearCookies()

    // 1. Visit Forgot Password
    await page.goto('/forgot-password')
    await expect(page.locator('h2')).toContainText('نسيت كلمة المرور؟')

    // 2. Request Reset
    await page.fill('input[name="email"]', email)
    await page.click('button[type="submit"]')

    // 3. Verify OTP screen
    await expect(page.locator('h2')).toContainText('تحقق من بريدك الإلكتروني', { timeout: 30000 })

    // 4. Get OTP
    await expect.poll(async () => {
      await page.request.get('/api/internal/cron/outbox-processor', {
        headers: { Authorization: `Bearer ${process.env.CRON_SECRET || 'test_cron_secret'}` }
      })
      return getOtpForEmail(email)
    }, { timeout: 30000 }).toBeTruthy()
    const resetOtpData = getOtpForEmail(email)
    const otp = resetOtpData!.otp
    expect(otp).toMatch(/^\d{6}$/)
    
    if (fs.existsSync(resetOtpData!.filePath)) fs.unlinkSync(resetOtpData!.filePath)

    // 5. Submit OTP
    await page.fill('input[name="otpCode"]', otp)
    await page.click('button[type="submit"]')

    // 6. Enter new password
    await expect(page.locator('h2')).toContainText('تعيين كلمة مرور جديدة', { timeout: 30000 })
    await page.fill('input[name="password"]', 'NewStrongPassword456!')
    await page.click('button[type="submit"]')

    // 7. Success
    await expect(page.locator('h2')).toContainText('تمت إعادة تعيين كلمة المرور', { timeout: 30000 })
  })
})
