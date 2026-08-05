import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test.describe('Phase 4A: Deep Client Management', () => {
  let fixtures: any;

  test.beforeAll(() => {
    const fixturePath = path.join(process.cwd(), '.storage', 'e2e-fixtures.json');
    fixtures = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
  });

  test('Admin can view client overview and it displays client details', async ({ page }) => {
    // Login
    await page.goto('/admin/login');
    await page.fill('input[name="email"]', fixtures.adminEmail);
    await page.fill('input[name="password"]', fixtures.adminPassword);
    await page.click('button[type="submit"]');
    
    await expect(page).toHaveURL(/\/admin/);

    // Go to client details page
    await page.goto(`/admin/clients/${fixtures.clientATenantId}`);
    await page.waitForLoadState('networkidle');

    // Verify client details are visible
    await expect(page.locator('text=Client A').first()).toBeVisible();
    await expect(page.locator('text=Demo Client 1').first()).toBeVisible();

    // Verify tabs are visible
    await expect(page.locator('a:has-text("Overview")')).toBeVisible();
    await expect(page.locator('a:has-text("Projects")')).toBeVisible();
    await expect(page.locator('a:has-text("Invoices")')).toBeVisible();
  });
});
