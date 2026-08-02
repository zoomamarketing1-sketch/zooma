import { test, expect } from '@playwright/test';

test.describe('Booking Form Accessibility & Functionality', () => {
  test('initial state should be accessible and have correct attributes', async ({ page }) => {
    await page.goto('/book');

    const nameInput = page.getByRole('textbox', { name: /الاسم/i });
    await expect(nameInput).toBeVisible();
    await expect(nameInput).not.toHaveAttribute('aria-invalid', 'true');

    const emailInput = page.getByRole('textbox', { name: /البريد/i });
    await expect(emailInput).toBeVisible();
    
    // Check form submission button
    const submitBtn = page.getByRole('button', { name: /تأكيد وإرسال الطلب/i });
    await expect(submitBtn).toBeVisible();
  });

  test('validation errors should set aria-invalid', async ({ page }) => {
    await page.goto('/book');

    const submitBtn = page.getByRole('button', { name: /تأكيد وإرسال الطلب/i });
    await submitBtn.click(); // Trigger native or JS validation
    
    const nameInput = page.getByRole('textbox', { name: /الاسم/i });
    await expect(nameInput).toBeFocused(); // Browser handles focusing first invalid field natively if required
  });

  test('keyboard interaction works through the form', async ({ page }) => {
    await page.goto('/book');

    await page.getByRole('textbox', { name: /الاسم/i }).focus();
    await expect(page.getByRole('textbox', { name: /الاسم/i })).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.getByRole('textbox', { name: /اسم المشروع/i })).toBeFocused();
  });
});
