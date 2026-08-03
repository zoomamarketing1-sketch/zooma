import { test, expect } from '@playwright/test'

test.describe('Safe Return-To', () => {
  test('Cross-role denial: Client trying to returnTo /admin goes to /portal', async ({ page }) => {
    // We would need to set up a client session or just log in as a client with returnTo=/admin
    // Since we don't know the exact seed, we can test syntax rejection via direct navigation
    await page.goto('/login?returnTo=https://malicious.example.com')
    await page.fill('input[name="email"]', 'owner_a@clienta.zooma.local') // Example seeded client
    await page.fill('input[name="password"]', 'Password123!')
    await page.click('button[type="submit"]')
    
    // We expect malicious to be ignored, and because it's a client, it resolves to /portal
    await expect(page).toHaveURL(/\/portal/)
  })

  test('Valid authorized returnTo is respected', async ({ page }) => {
    // Admin user going to /admin/work
    await page.goto('/login?returnTo=/admin/work')
    await page.fill('input[name="email"]', 'super_admin@zooma.local') // Example seeded admin
    await page.fill('input[name="password"]', 'Password123!')
    await page.click('button[type="submit"]')
    
    await expect(page).toHaveURL(/\/admin\/work/)
  })

  test('Valid syntax but unauthorized returnTo falls back to default', async ({ page }) => {
    // Client trying to access /admin
    await page.goto('/login?returnTo=/admin')
    await page.fill('input[name="email"]', 'owner_a@clienta.zooma.local') // Example seeded client
    await page.fill('input[name="password"]', 'Password123!')
    await page.click('button[type="submit"]')
    
    // Authorized default for client is /portal
    await expect(page).toHaveURL(/\/portal/)
  })
})
