import { test, expect } from '@playwright/test'

test.describe('Staff Dashboard', () => {
  test('Client is denied from /staff and /staff/design', async ({ page }) => {
    // Log in as client
    await page.goto('/login')
    await page.fill('input[name="email"]', 'owner_a@clienta.zooma.local') // Example seeded client
    await page.fill('input[name="password"]', 'Password123!')
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL(/\/portal/)

    // Attempt to access staff
    await page.goto('/staff')
    await expect(page).toHaveURL(/\/forbidden/)

    await page.goto('/staff/design')
    await expect(page).toHaveURL(/\/forbidden/)
  })

  test('Employee can access /staff but denied from /staff/design', async ({ page }) => {
    // Log in as employee
    await page.goto('/login')
    await page.fill('input[name="email"]', 'employee1@zooma.local') // Need proper seed for employee
    await page.fill('input[name="password"]', 'Password123!')
    await page.click('button[type="submit"]')

    // Because employee1 doesn't have a specific workspace permission in our priority list, they fall back to /staff
    await expect(page).toHaveURL(/\/staff/)

    await page.goto('/staff/design')
    await expect(page).toHaveURL(/\/forbidden/)
  })

  test('Designer can access /staff/design', async ({ page }) => {
    // Log in as designer
    await page.goto('/login')
    await page.fill('input[name="email"]', 'designer1@zooma.local') // Need proper seed for designer
    await page.fill('input[name="password"]', 'Password123!')
    await page.click('button[type="submit"]')

    await expect(page).toHaveURL(/\/staff\/design/)
  })
})
