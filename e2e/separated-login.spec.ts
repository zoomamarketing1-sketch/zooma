import { test, expect } from '@playwright/test'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

test.describe('Separated Secure Login Portals', () => {
  
  test('Admin login page renders securely', async ({ page }) => {
    const res = await page.goto('/admin/login')
    expect(res?.status()).toBe(200)
    
    // Check for "الإدارة العليا" text
    await expect(page.locator('text=الإدارة العليا')).toBeVisible()
    
    // Verify security headers from middleware
    const headers = res?.headers()
    expect(headers?.['x-frame-options']).toBe('DENY')
    expect(headers?.['x-content-type-options']).toBe('nosniff')
  })

  test('Staff login page renders securely', async ({ page }) => {
    const res = await page.goto('/staff/login')
    expect(res?.status()).toBe(200)
    
    await expect(page.locator('text=فريق العمل')).toBeVisible()
    const headers = res?.headers()
    expect(headers?.['x-frame-options']).toBe('DENY')
  })

  test('Sales login page renders securely', async ({ page }) => {
    const res = await page.goto('/sales/login')
    expect(res?.status()).toBe(200)
    
    await expect(page.locator('text=فريق المبيعات')).toBeVisible()
    const headers = res?.headers()
    expect(headers?.['x-frame-options']).toBe('DENY')
  })

})
