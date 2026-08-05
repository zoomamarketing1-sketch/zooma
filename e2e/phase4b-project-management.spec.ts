import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test.describe('Phase 4B: Deep Project Management', () => {
  let fixtures: any;

  test.beforeAll(() => {
    const fixturePath = path.join(process.cwd(), '.storage', 'e2e-fixtures.json');
    fixtures = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
  });

  test('Admin can view project overview and it displays project details', async ({ page }) => {
    // Login
    await page.goto('/admin/login');
    await page.fill('input[name="email"]', fixtures.adminEmail);
    await page.fill('input[name="password"]', fixtures.adminPassword);
    await page.click('button[type="submit"]');
    
    await expect(page).toHaveURL(/\/admin/);

    // Go to project details page
    await page.goto(`/admin/projects/${fixtures.clientAProjectId}`);
    await page.waitForLoadState('networkidle');

    // Verify project details are visible
    await expect(page.locator(`text=${fixtures.clientAProjectName}`).first()).toBeVisible();
    await expect(page.locator('text=Client A')).toBeVisible();

    // Verify tabs are visible
    await expect(page.locator('a:has-text("Overview")')).toBeVisible();
    await expect(page.locator('a:has-text("Deliverables")')).toBeVisible();
    await expect(page.locator('a:has-text("Members")')).toBeVisible();
  });
});
