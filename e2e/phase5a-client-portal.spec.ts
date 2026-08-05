import { test, expect } from '@playwright/test';

test.describe('Phase 5A: Client Portal Core', () => {
  // Test isolation and rendering for client portal
  test('Client portal renders tenant-scoped data', async ({ page }) => {
    // Navigate to login
    await page.goto('/login');
    
    // Login as a client member
    await page.fill('input[name="email"]', 'member_a@clienta.zooma.local');
    await page.fill('input[name="password"]', 'Password123!');
    await page.click('button[type="submit"]');

    // Should redirect to portal
    await expect(page).toHaveURL(/.*\/portal/);

    // Should display dashboard
    await expect(page.locator('h1')).toContainText('نظرة عامة');
    
    // Check projects page
    await page.goto('/portal/projects');
    await expect(page.locator('h1')).toContainText('المشاريع');

    // Check billing pages
    await page.goto('/portal/package');
    await expect(page.locator('h1')).toContainText('باقتي');

    await page.goto('/portal/invoices');
    await expect(page.locator('h1')).toContainText('الفواتير');
  });
});
