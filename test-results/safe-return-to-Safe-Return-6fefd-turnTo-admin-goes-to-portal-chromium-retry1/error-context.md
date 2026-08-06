# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: safe-return-to.spec.ts >> Safe Return-To >> Cross-role denial: Client trying to returnTo /admin goes to /portal
- Location: e2e/safe-return-to.spec.ts:4:7

# Error details

```
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/portal/
Received string:  "http://localhost:3000/mfa?returnTo=https%3A%2F%2Fmalicious.example.com"
Timeout: 5000ms

Call log:
  - Expect "toHaveURL" with timeout 5000ms
    3 × locator resolved to <html lang="ar" dir="rtl" class="cairo_883b24e3-module__pW5XIG__variable">…</html>
      - unexpected value "http://localhost:3000/login?returnTo=https://malicious.example.com"
    11 × locator resolved to <html lang="ar" dir="rtl" class="cairo_883b24e3-module__pW5XIG__variable">…</html>
       - unexpected value "http://localhost:3000/mfa?returnTo=https%3A%2F%2Fmalicious.example.com"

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
- main: MFA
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
  3  | test.describe('Safe Return-To', () => {
  4  |   test('Cross-role denial: Client trying to returnTo /admin goes to /portal', async ({ page }) => {
  5  |     // We would need to set up a client session or just log in as a client with returnTo=/admin
  6  |     // Since we don't know the exact seed, we can test syntax rejection via direct navigation
  7  |     await page.goto('/login?returnTo=https://malicious.example.com')
  8  |     await page.fill('input[name="email"]', 'owner_a@clienta.zooma.local') // Example seeded client
  9  |     await page.fill('input[name="password"]', 'Password123!')
  10 |     await page.click('button[type="submit"]')
  11 |     
  12 |     // We expect malicious to be ignored, and because it's a client, it resolves to /portal
> 13 |     await expect(page).toHaveURL(/\/portal/)
     |                        ^ Error: expect(page).toHaveURL(expected) failed
  14 |   })
  15 | 
  16 |   test('Valid authorized returnTo is respected', async ({ page }) => {
  17 |     // Admin user going to /admin/work
  18 |     await page.goto('/login?returnTo=/admin/work')
  19 |     await page.fill('input[name="email"]', 'super_admin@zooma.local') // Example seeded admin
  20 |     await page.fill('input[name="password"]', 'Password123!')
  21 |     await page.click('button[type="submit"]')
  22 |     
  23 |     await expect(page).toHaveURL(/\/admin\/work/)
  24 |   })
  25 | 
  26 |   test('Valid syntax but unauthorized returnTo falls back to default', async ({ page }) => {
  27 |     // Client trying to access /admin
  28 |     await page.goto('/login?returnTo=/admin')
  29 |     await page.fill('input[name="email"]', 'owner_a@clienta.zooma.local') // Example seeded client
  30 |     await page.fill('input[name="password"]', 'Password123!')
  31 |     await page.click('button[type="submit"]')
  32 |     
  33 |     // Authorized default for client is /portal
  34 |     await expect(page).toHaveURL(/\/portal/)
  35 |   })
  36 | })
  37 | 
```