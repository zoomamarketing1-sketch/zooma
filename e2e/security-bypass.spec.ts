import { test, expect } from '@playwright/test'

test.describe('Security Bypass Protection', () => {
  test('Direct access to cron endpoints without CRON_SECRET is rejected', async ({ request }) => {
    const res = await request.get('/api/internal/cron/export-jobs')
    expect(res.status()).toBe(401)
  })

  test('Direct access to cron endpoints with invalid secret is rejected', async ({ request }) => {
    const res = await request.get('/api/internal/cron/export-jobs', {
      headers: { Authorization: 'Bearer INVALID_SECRET_XYZ' }
    })
    expect(res.status()).toBe(401)
  })

  // The actual cron endpoints will successfully trigger if CRON_SECRET matches, but we don't have it in the E2E environment by default unless seeded
})
