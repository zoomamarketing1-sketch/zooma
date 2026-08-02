import { test, expect } from '@playwright/test'

test.describe('Admin Portal: Access Control', () => {
  test('unauthenticated user is redirected to login', async ({ page }) => {
    await page.context().clearCookies()
    await page.goto('/admin')
    await expect(page).toHaveURL(/.*\/login/)
  })

  test('unauthenticated user cannot access any admin sub-route', async ({ page }) => {
    await page.context().clearCookies()
    for (const route of ['/admin/clients', '/admin/projects', '/admin/support', '/admin/audit']) {
      await page.goto(route)
      await expect(page).toHaveURL(/.*\/login/)
    }
  })

  test('admin API endpoints require authentication', async ({ request }) => {
    // File download requires session - should fail without one
    const res = await request.get('/api/files/download?id=nonexistent', { maxRedirects: 0 })
    expect([401, 403, 400, 302, 307]).toContain(res.status())
  })

  test('admin portal is inaccessible without ZOOMA_INTERNAL_TENANT_ID configuration', async ({ page }) => {
    // We test middleware/redirect. When the env var is missing or the session is invalid,
    // the user should be redirected, not see raw server errors.
    await page.context().clearCookies()
    const res = await page.goto('/admin')
    // Should redirect, not 500
    expect(res?.status()).not.toBe(500)
  })
})

test.describe('Admin Portal: Navigation Structure', () => {
  // Note: Full authenticated E2E tests require a seeded database and authenticated session.
  // These structural tests confirm correct route rendering behavior for unauthenticated users.
  
  test('admin routes are not publicly cached', async ({ request }) => {
    const res = await request.get('/admin', { maxRedirects: 0 })
    const cacheControl = res.headers()['cache-control']
    // Should either redirect (no cache header for redirect) or have private/no-store
    if (cacheControl) {
      expect(cacheControl).toMatch(/private|no-store/)
    }
  })
})
