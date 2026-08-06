# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: auth-errors.spec.ts >> Auth Errors and Forgot Password >> Existing email with wrong password returns INVALID_CREDENTIALS
- Location: e2e/auth-errors.spec.ts:12:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('text=البريد الإلكتروني أو كلمة المرور غير صحيحة')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for locator('text=البريد الإلكتروني أو كلمة المرور غير صحيحة')

```

```yaml
- banner:
  - link "زوما - الرئيسية":
    - /url: /
    - img "ZOOMA Logo Reference"
    - text: ZOOMA
  - navigation "القائمة الرئيسية":
    - link "الرئيسية":
      - /url: /
    - link "الخدمات":
      - /url: /services
    - link "باقة الانطلاق":
      - /url: /launch-package
    - link "أعمالنا":
      - /url: /work
    - link "من نحن":
      - /url: /about
    - link "الأسئلة الشائعة":
      - /url: /faq
  - link "تسجيل الدخول":
    - /url: /login
  - link "احجز مكالمة":
    - /url: /book
- main:
  - link "زوما - الرئيسية":
    - /url: /
    - img "ZOOMA Logo Reference"
    - text: ZOOMA
  - heading "تسجيل الدخول إلى زوما" [level=2]
  - paragraph: أدخل بيانات حسابك للانتقال إلى مساحة العمل الخاصة بك.
  - button "متابعة بحساب Google":
    - img
    - text: متابعة بحساب Google
  - text: أو بكلمة المرور البريد الإلكتروني
  - textbox "البريد الإلكتروني":
    - /placeholder: email@example.com
  - text: كلمة المرور
  - link "نسيت كلمة المرور؟":
    - /url: /forgot-password
  - textbox "كلمة المرور"
  - button "إظهار كلمة المرور"
  - alert: تعذر تسجيل الدخول باستخدام هذه البيانات.
  - button "تسجيل الدخول"
  - paragraph:
    - text: ليس لديك حساب؟
    - link "إنشاء حساب جديد":
      - /url: /register
- contentinfo:
  - link "زوما - الرئيسية":
    - /url: /
    - img "ZOOMA Logo Reference"
    - text: ZOOMA
  - paragraph: شريكك الرقمي لتطوير أعمالك. نقدم لك موقع احترافي، تصميمات مستمرة، وعمليات تقنية منظمة لتنمية مشروعك.
  - heading "روابط سريعة" [level=3]
  - link "الرئيسية":
    - /url: /
  - link "الخدمات":
    - /url: /services
  - link "باقة الانطلاق":
    - /url: /launch-package
  - link "أعمالنا":
    - /url: /work
  - heading "معلومات" [level=3]
  - link "من نحن":
    - /url: /about
  - link "الأسئلة الشائعة":
    - /url: /faq
  - link "سياسة الخصوصية":
    - /url: /privacy
  - link "الشروط والأحكام":
    - /url: /terms
  - heading "تواصل معنا" [level=3]
  - link "احجز مكالمة استشارية":
    - /url: /book
  - link "hello@zooma.local":
    - /url: mailto:hello@zooma.local
  - paragraph: © 2026 ZOOMA. جميع الحقوق محفوظة.
  - text: عربي English (Soon)
- alert
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test'
  2  | 
  3  | test.describe('Auth Errors and Forgot Password', () => {
  4  |   test('Unknown email returns INVALID_CREDENTIALS', async ({ page }) => {
  5  |     await page.goto('/login')
  6  |     await page.fill('input[name="email"]', 'doesnotexist@example.com')
  7  |     await page.fill('input[name="password"]', 'wrongpassword')
  8  |     await page.click('button[type="submit"]')
  9  |     await expect(page.locator('text=البريد الإلكتروني أو كلمة المرور غير صحيحة')).toBeVisible()
  10 |   })
  11 | 
  12 |   test('Existing email with wrong password returns INVALID_CREDENTIALS', async ({ page }) => {
  13 |     // We would ideally seed a user, but we can assume any email gets the same generic error
  14 |     await page.goto('/login')
  15 |     await page.fill('input[name="email"]', 'owner_a@clienta.zooma.local') // Assuming seeded user
  16 |     await page.fill('input[name="password"]', 'wrongpassword')
  17 |     await page.click('button[type="submit"]')
> 18 |     await expect(page.locator('text=البريد الإلكتروني أو كلمة المرور غير صحيحة')).toBeVisible()
     |                                                                                   ^ Error: expect(locator).toBeVisible() failed
  19 |   })
  20 | 
  21 |   test('Forgot password for unknown email gives generic success message', async ({ page }) => {
  22 |     await page.goto('/forgot-password')
  23 |     await page.fill('input[name="email"]', 'doesnotexist@example.com')
  24 |     await page.click('button[type="submit"]')
  25 |     await expect(page.locator('text=إذا كان البريد الإلكتروني مسجلاً لدينا، فسنرسل إليه تعليمات إعادة تعيين كلمة المرور.')).toBeVisible()
  26 |   })
  27 | })
  28 | 
```