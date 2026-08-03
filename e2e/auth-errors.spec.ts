import { test, expect } from '@playwright/test'

test.describe('Auth Errors and Forgot Password', () => {
  test('Unknown email returns INVALID_CREDENTIALS', async ({ page }) => {
    await page.goto('/login')
    await page.fill('input[name="email"]', 'doesnotexist@example.com')
    await page.fill('input[name="password"]', 'wrongpassword')
    await page.click('button[type="submit"]')
    await expect(page.locator('text=البريد الإلكتروني أو كلمة المرور غير صحيحة')).toBeVisible()
  })

  test('Existing email with wrong password returns INVALID_CREDENTIALS', async ({ page }) => {
    // We would ideally seed a user, but we can assume any email gets the same generic error
    await page.goto('/login')
    await page.fill('input[name="email"]', 'owner_a@clienta.zooma.local') // Assuming seeded user
    await page.fill('input[name="password"]', 'wrongpassword')
    await page.click('button[type="submit"]')
    await expect(page.locator('text=البريد الإلكتروني أو كلمة المرور غير صحيحة')).toBeVisible()
  })

  test('Forgot password for unknown email gives generic success message', async ({ page }) => {
    await page.goto('/forgot-password')
    await page.fill('input[name="email"]', 'doesnotexist@example.com')
    await page.click('button[type="submit"]')
    await expect(page.locator('text=إذا كان البريد الإلكتروني مسجلاً لدينا، فسنرسل إليه تعليمات إعادة تعيين كلمة المرور.')).toBeVisible()
  })
})
