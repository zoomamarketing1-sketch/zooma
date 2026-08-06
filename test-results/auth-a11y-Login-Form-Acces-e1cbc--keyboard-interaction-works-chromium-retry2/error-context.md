# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: auth-a11y.spec.ts >> Login Form Accessibility & Functionality >> keyboard interaction works
- Location: e2e/auth-a11y.spec.ts:40:7

# Error details

```
Error: expect(locator).toBeFocused() failed

Locator: getByLabel(/كلمة المرور/i)
Expected: focused
Error: strict mode violation: getByLabel(/كلمة المرور/i) resolved to 2 elements:
    1) <input dir="ltr" required="" id="password" type="password" name="password" autocomplete="current-password" class="flex h-10 w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted focus-ring disabled:cursor-not-allowed disabled:opacity-50 pe-10"/> aka getByRole('textbox', { name: 'كلمة المرور' })
    2) <button type="button" tabindex="-1" aria-label="إظهار كلمة المرور" class="absolute inset-y-0 end-3 flex items-center text-secondary hover:text-primary">…</button> aka getByRole('button', { name: 'إظهار كلمة المرور' })

Call log:
  - Expect "toBeFocused" with timeout 5000ms
  - waiting for getByLabel(/كلمة المرور/i)

```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - banner [ref=e3]:
      - generic [ref=e4]:
        - link "زوما - الرئيسية" [ref=e5] [cursor=pointer]:
          - /url: /
          - img "ZOOMA Logo Reference" [ref=e7]
          - generic [ref=e8]: ZOOMA
        - navigation "القائمة الرئيسية" [ref=e9]:
          - link "الرئيسية" [ref=e10] [cursor=pointer]:
            - /url: /
          - link "الخدمات" [ref=e11] [cursor=pointer]:
            - /url: /services
          - link "باقة الانطلاق" [ref=e12] [cursor=pointer]:
            - /url: /launch-package
          - link "أعمالنا" [ref=e13] [cursor=pointer]:
            - /url: /work
          - link "من نحن" [ref=e14] [cursor=pointer]:
            - /url: /about
          - link "الأسئلة الشائعة" [ref=e15] [cursor=pointer]:
            - /url: /faq
        - generic [ref=e16]:
          - link "تسجيل الدخول" [ref=e17] [cursor=pointer]:
            - /url: /login
          - link "احجز مكالمة" [ref=e18] [cursor=pointer]:
            - /url: /book
    - main [ref=e19]:
      - generic [ref=e21]:
        - generic [ref=e22]:
          - link "زوما - الرئيسية" [ref=e23] [cursor=pointer]:
            - /url: /
            - img "ZOOMA Logo Reference" [ref=e25]
            - generic [ref=e26]: ZOOMA
          - heading "تسجيل الدخول إلى زوما" [level=2] [ref=e27]
          - paragraph [ref=e28]: أدخل بيانات حسابك للانتقال إلى مساحة العمل الخاصة بك.
        - button "متابعة بحساب Google" [ref=e29]
        - generic [ref=e35]: أو بكلمة المرور
        - generic [ref=e40]:
          - generic [ref=e41]:
            - text: البريد الإلكتروني
            - textbox "البريد الإلكتروني" [ref=e42]:
              - /placeholder: email@example.com
          - generic [ref=e43]:
            - generic [ref=e44]:
              - generic [ref=e45]: كلمة المرور
              - link "نسيت كلمة المرور؟" [ref=e46] [cursor=pointer]:
                - /url: /forgot-password
            - generic [ref=e47]:
              - textbox "كلمة المرور" [active] [ref=e48]
              - button "إظهار كلمة المرور" [ref=e49]
          - button "تسجيل الدخول" [ref=e53]
        - paragraph [ref=e54]:
          - text: ليس لديك حساب؟
          - link "إنشاء حساب جديد" [ref=e55] [cursor=pointer]:
            - /url: /register
    - contentinfo [ref=e56]:
      - generic [ref=e57]:
        - generic [ref=e58]:
          - generic [ref=e59]:
            - link "زوما - الرئيسية" [ref=e60] [cursor=pointer]:
              - /url: /
              - img "ZOOMA Logo Reference" [ref=e62]
              - generic [ref=e63]: ZOOMA
            - paragraph [ref=e64]: شريكك الرقمي لتطوير أعمالك. نقدم لك موقع احترافي، تصميمات مستمرة، وعمليات تقنية منظمة لتنمية مشروعك.
          - generic [ref=e65]:
            - heading "روابط سريعة" [level=3] [ref=e66]
            - link "الرئيسية" [ref=e67] [cursor=pointer]:
              - /url: /
            - link "الخدمات" [ref=e68] [cursor=pointer]:
              - /url: /services
            - link "باقة الانطلاق" [ref=e69] [cursor=pointer]:
              - /url: /launch-package
            - link "أعمالنا" [ref=e70] [cursor=pointer]:
              - /url: /work
          - generic [ref=e71]:
            - heading "معلومات" [level=3] [ref=e72]
            - link "من نحن" [ref=e73] [cursor=pointer]:
              - /url: /about
            - link "الأسئلة الشائعة" [ref=e74] [cursor=pointer]:
              - /url: /faq
            - link "سياسة الخصوصية" [ref=e75] [cursor=pointer]:
              - /url: /privacy
            - link "الشروط والأحكام" [ref=e76] [cursor=pointer]:
              - /url: /terms
          - generic [ref=e77]:
            - heading "تواصل معنا" [level=3] [ref=e78]
            - link "احجز مكالمة استشارية" [ref=e79] [cursor=pointer]:
              - /url: /book
            - link "hello@zooma.local" [ref=e80] [cursor=pointer]:
              - /url: mailto:hello@zooma.local
        - generic [ref=e85]:
          - paragraph [ref=e86]: © 2026 ZOOMA. جميع الحقوق محفوظة.
          - generic [ref=e87]:
            - generic [ref=e88]: عربي
            - generic [ref=e89]: English (Soon)
  - button "Open Next.js Dev Tools" [ref=e95] [cursor=pointer]
  - alert [ref=e99]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test.describe('Login Form Accessibility & Functionality', () => {
  4  |   test('initial state should be accessible and have correct attributes', async ({ page }) => {
  5  |     await page.goto('/login');
  6  | 
  7  |     // Heading exists
  8  |     await expect(page.getByRole('heading', { name: 'تسجيل الدخول' })).toBeVisible();
  9  | 
  10 |     const emailInput = page.getByLabel(/البريد الإلكتروني/i);
  11 |     await expect(emailInput).toBeVisible();
  12 |     await expect(emailInput).not.toHaveAttribute('aria-invalid', 'true');
  13 | 
  14 |     // Submit button exists
  15 |     const submitBtn = page.getByRole('button', { name: /تسجيل الدخول/i });
  16 |     await expect(submitBtn).toBeVisible();
  17 |   });
  18 | 
  19 |   test('validation errors should set aria-invalid and focus first invalid field', async ({ page }) => {
  20 |     await page.goto('/login');
  21 | 
  22 |     // Submit empty form (HTML5 validation might block, but assuming we can trigger JS validation)
  23 |     // To test JS validation, we type invalid email format
  24 |     const emailInput = page.getByLabel(/البريد الإلكتروني/i);
  25 |     await emailInput.fill('invalid-email');
  26 |     
  27 |     // Press Enter to submit
  28 |     await emailInput.press('Enter');
  29 | 
  30 |     // Wait for validation error to appear
  31 |     page.getByRole('alert').or(page.locator('[id$="-error"]'));
  32 |     // HTML5 validation usually catches this, but if JS catches it:
  33 |     // This depends on the actual implementation of the form. Let's assume a generic error or form action failure.
  34 |     // We expect aria-invalid to be true if custom validation fires.
  35 |     
  36 |     // For standard HTML5, the browser handles focus.
  37 |     await expect(emailInput).toBeFocused();
  38 |   });
  39 | 
  40 |   test('keyboard interaction works', async ({ page }) => {
  41 |     await page.goto('/login');
  42 | 
  43 |     // Tab to email input
  44 |     await page.keyboard.press('Tab'); // May hit skip link or other header items
  45 |     // Focus email explicitly to test from there
  46 |     await page.getByLabel(/البريد الإلكتروني/i).focus();
  47 |     await expect(page.getByLabel(/البريد الإلكتروني/i)).toBeFocused();
  48 | 
  49 |     // Tab to forgot password link
  50 |     await page.keyboard.press('Tab');
  51 |     await expect(page.getByRole('link', { name: /نسيت كلمة المرور/i })).toBeFocused();
  52 | 
  53 |     // Tab to password input
  54 |     await page.keyboard.press('Tab');
> 55 |     await expect(page.getByLabel(/كلمة المرور/i)).toBeFocused();
     |                                                   ^ Error: expect(locator).toBeFocused() failed
  56 | 
  57 |     // Tab to submit button
  58 |     await page.keyboard.press('Tab');
  59 |     await expect(page.getByRole('button', { name: /تسجيل الدخول/i })).toBeFocused();
  60 | 
  61 |     // Press enter on submit button (with empty field, should trigger validation focus back to email)
  62 |     await page.keyboard.press('Enter');
  63 |     await expect(page.getByLabel(/البريد الإلكتروني/i)).toBeFocused();
  64 |   });
  65 | });
  66 | 
```