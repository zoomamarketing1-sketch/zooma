# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase4b-project-management.spec.ts >> Phase 4B: Deep Project Management >> Admin can view project overview and it displays project details
- Location: e2e/phase4b-project-management.spec.ts:13:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('text=Demo Active Project (Client 1)').first()
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for locator('text=Demo Active Project (Client 1)').first()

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
  - heading "الإدارة العليا" [level=2]
  - paragraph: مساحة آمنة. يتطلب تسجيل الدخول المصادقة الثنائية.
  - text: البريد الإلكتروني
  - textbox "البريد الإلكتروني":
    - /placeholder: admin@zooma.com
  - text: كلمة المرور
  - textbox "كلمة المرور"
  - button
  - button "متابعة للمصادقة"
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
  1  | import { test, expect } from '@playwright/test';
  2  | import fs from 'fs';
  3  | import path from 'path';
  4  | 
  5  | test.describe('Phase 4B: Deep Project Management', () => {
  6  |   let fixtures: any;
  7  | 
  8  |   test.beforeAll(() => {
  9  |     const fixturePath = path.join(process.cwd(), '.storage', 'e2e-fixtures.json');
  10 |     fixtures = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
  11 |   });
  12 | 
  13 |   test('Admin can view project overview and it displays project details', async ({ page }) => {
  14 |     // Login
  15 |     await page.goto('/admin/login');
  16 |     await page.fill('input[name="email"]', fixtures.adminEmail);
  17 |     await page.fill('input[name="password"]', fixtures.adminPassword);
  18 |     await page.click('button[type="submit"]');
  19 |     
  20 |     await expect(page).toHaveURL(/\/admin/);
  21 | 
  22 |     // Go to project details page
  23 |     await page.goto(`/admin/projects/${fixtures.clientAProjectId}`);
  24 |     await page.waitForLoadState('networkidle');
  25 | 
  26 |     // Verify project details are visible
> 27 |     await expect(page.locator(`text=${fixtures.clientAProjectName}`).first()).toBeVisible();
     |                                                                               ^ Error: expect(locator).toBeVisible() failed
  28 |     await expect(page.locator('text=Client A')).toBeVisible();
  29 | 
  30 |     // Verify tabs are visible
  31 |     await expect(page.locator('a:has-text("Overview")')).toBeVisible();
  32 |     await expect(page.locator('a:has-text("Deliverables")')).toBeVisible();
  33 |     await expect(page.locator('a:has-text("Members")')).toBeVisible();
  34 |   });
  35 | });
  36 | 
```