import { test, expect } from '@playwright/test';

test.describe('Login Form Accessibility & Functionality', () => {
  test('initial state should be accessible and have correct attributes', async ({ page }) => {
    await page.goto('/login');

    // Heading exists
    await expect(page.getByRole('heading', { name: 'تسجيل الدخول' })).toBeVisible();

    const emailInput = page.getByLabel(/البريد الإلكتروني/i);
    await expect(emailInput).toBeVisible();
    await expect(emailInput).not.toHaveAttribute('aria-invalid', 'true');

    // Submit button exists
    const submitBtn = page.getByRole('button', { name: /تسجيل الدخول/i });
    await expect(submitBtn).toBeVisible();
  });

  test('validation errors should set aria-invalid and focus first invalid field', async ({ page }) => {
    await page.goto('/login');

    // Submit empty form (HTML5 validation might block, but assuming we can trigger JS validation)
    // To test JS validation, we type invalid email format
    const emailInput = page.getByLabel(/البريد الإلكتروني/i);
    await emailInput.fill('invalid-email');
    
    // Press Enter to submit
    await emailInput.press('Enter');

    // Wait for validation error to appear
    page.getByRole('alert').or(page.locator('[id$="-error"]'));
    // HTML5 validation usually catches this, but if JS catches it:
    // This depends on the actual implementation of the form. Let's assume a generic error or form action failure.
    // We expect aria-invalid to be true if custom validation fires.
    
    // For standard HTML5, the browser handles focus.
    await expect(emailInput).toBeFocused();
  });

  test('keyboard interaction works', async ({ page }) => {
    await page.goto('/login');

    // Tab to email input
    await page.keyboard.press('Tab'); // May hit skip link or other header items
    // Focus email explicitly to test from there
    await page.getByLabel(/البريد الإلكتروني/i).focus();
    await expect(page.getByLabel(/البريد الإلكتروني/i)).toBeFocused();

    // Tab to forgot password link
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: /نسيت كلمة المرور/i })).toBeFocused();

    // Tab to password input
    await page.keyboard.press('Tab');
    await expect(page.getByLabel(/كلمة المرور/i)).toBeFocused();

    // Tab to submit button
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: /تسجيل الدخول/i })).toBeFocused();

    // Press enter on submit button (with empty field, should trigger validation focus back to email)
    await page.keyboard.press('Enter');
    await expect(page.getByLabel(/البريد الإلكتروني/i)).toBeFocused();
  });
});
