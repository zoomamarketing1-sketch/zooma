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

  test('Client login page renders securely', async ({ page }) => {
    const res = await page.goto('/login')
    expect(res?.status()).toBe(200)
    
    // Check for general login context text
    await expect(page.getByRole('heading', { name: 'تسجيل الدخول إلى زوما' })).toBeVisible()
    const headers = res?.headers()
    expect(headers?.['x-frame-options']).toBe('DENY')
  })

  test('Invalid credentials display universal error message', async ({ page }) => {
    await page.goto('/admin/login')
    
    // Fill form with invalid credentials
    await page.fill('input[name="email"]', 'nonexistent@example.com')
    await page.fill('input[name="password"]', 'wrongpassword')
    
    // Submit form
    await page.click('button[type="submit"]')
    
    // Verify universal error message
    await expect(page.locator('text=تعذر تسجيل الدخول باستخدام هذه البيانات.')).toBeVisible()
  })

  test('Form validation prevents submission of invalid emails', async ({ page }) => {
    await page.goto('/admin/login')
    
    // Fill form with invalid email format
    await page.fill('input[name="email"]', 'invalid-email')
    await page.fill('input[name="password"]', 'password123')
    
    // In modern browsers, HTML5 validation kicks in before submission
    // We can evaluate if the form is valid
    const isEmailValid = await page.$eval('input[name="email"]', (el: HTMLInputElement) => el.checkValidity())
    expect(isEmailValid).toBe(false)
  })

})
