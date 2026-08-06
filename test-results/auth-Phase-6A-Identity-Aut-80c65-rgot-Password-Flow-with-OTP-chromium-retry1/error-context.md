# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: auth.spec.ts >> Phase 6A: Identity & Authentication E2E >> Forgot Password Flow with OTP
- Location: e2e/auth.spec.ts:80:7

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('h2')
Expected substring: "نسيت كلمة المرور؟"
Error: strict mode violation: locator('h2') resolved to 2 elements:
    1) <h2 class="text-lg font-semibold text-neutral-900">حالة المشاريع النشطة</h2> aka getByText('حالة المشاريع النشطة')
    2) <h2 class="text-lg font-semibold text-neutral-900">آخر النشاطات</h2> aka getByText('آخر النشاطات')

Call log:
  - Expect "toContainText" with timeout 5000ms
  - waiting for locator('h2')

```

# Page snapshot

```yaml
- generic [active] [ref=f1e1]:
  - generic [ref=f1e2]: جاري التحميل...
  - button "Open Next.js Dev Tools" [ref=f1e9] [cursor=pointer]
  - alert [ref=f1e13]
```

# Test source

```ts
  9   |     const secret = process.env.OTP_SECRET || 'fallback_secret'
  10  |     const hmac = crypto.createHmac('sha256', secret).update(email.toLowerCase().trim()).digest('hex')
  11  |     const baseDir = path.join(process.cwd(), '.storage', 'test-mail')
  12  |     if (!fs.existsSync(baseDir)) return null
  13  |     const runDirs = fs.readdirSync(baseDir)
  14  |     for (const runDir of runDirs) {
  15  |       const workerDirs = fs.readdirSync(path.join(baseDir, runDir))
  16  |       for (const workerDir of workerDirs) {
  17  |         const files = fs.readdirSync(path.join(baseDir, runDir, workerDir))
  18  |         for (const file of files) {
  19  |           if (file.endsWith('.json')) {
  20  |             const data = JSON.parse(fs.readFileSync(path.join(baseDir, runDir, workerDir, file), 'utf8'))
  21  |             if (data.recipientHmac === hmac && !data.consumed) {
  22  |               return { otp: data.otp, filePath: path.join(baseDir, runDir, workerDir, file) }
  23  |             }
  24  |           }
  25  |         }
  26  |       }
  27  |     }
  28  |     return null
  29  |   }
  30  | 
  31  |   test.afterEach(async () => {
  32  |     // We do not wipe the whole directory here to avoid race conditions with parallel tests, 
  33  |     // but the test will mark OTPs as consumed by deleting them explicitly when read if needed,
  34  |     // or we can just leave them as they have unique HMACs per test via email suffix.
  35  |   })
  36  | 
  37  |   test('Registration Flow with OTP and Security Block', async ({ page }) => {
  38  |     const randomSuffix = Date.now()
  39  |     const email = `e2e_register_${randomSuffix}@zooma.local`
  40  | 
  41  |     // 1. Visit Register Page
  42  |     await page.goto('/register')
  43  |     await expect(page.locator('h2')).toContainText('إنشاء حساب جديد')
  44  | 
  45  |     // 2. Submit Form
  46  |     await page.fill('input[name="fullName"]', 'E2E User')
  47  |     await page.fill('input[name="businessName"]', 'E2E Business')
  48  |     await page.fill('input[name="email"]', email)
  49  |     await page.fill('input[name="password"]', 'StrongE2EPassword123!')
  50  |     await page.check('input[name="termsAccepted"]')
  51  |     
  52  |     await page.click('button[type="submit"]')
  53  | 
  54  |     // 3. Wait for OTP challenge screen
  55  |     await expect(page.locator('h2')).toContainText('تحقق من بريدك الإلكتروني', { timeout: 30000 })
  56  | 
  57  |     // 4. Retrieve OTP from test boundary
  58  |     await expect.poll(async () => {
  59  |       await page.request.get('/api/internal/cron/outbox-processor', {
  60  |         headers: { Authorization: `Bearer ${process.env.CRON_SECRET || 'test_cron_secret'}` }
  61  |       })
  62  |       return getOtpForEmail(email)
  63  |     }, { timeout: 30000 }).toBeTruthy()
  64  |     const otpData = getOtpForEmail(email)
  65  |     const otp = otpData!.otp
  66  |     
  67  |     // consume it so we don't read it again
  68  |     if (fs.existsSync(otpData!.filePath)) fs.unlinkSync(otpData!.filePath)
  69  | 
  70  |     expect(otp).toMatch(/^\d{6}$/)
  71  | 
  72  |     // 5. Submit OTP
  73  |     await page.fill('input[name="otpCode"]', otp)
  74  |     await page.click('button[type="submit"]')
  75  | 
  76  |     // 6. Should redirect to portal
  77  |     await expect(page).toHaveURL(/\/portal/, { timeout: 30000 })
  78  |   })
  79  | 
  80  |   test('Forgot Password Flow with OTP', async ({ page }) => {
  81  |     const randomSuffix = Date.now()
  82  |     const email = `e2e_forgot_${randomSuffix}@zooma.local`
  83  | 
  84  |     // Register first via UI to have an existing user
  85  |     await page.goto('/register')
  86  |     await page.fill('input[name="fullName"]', 'Forgot Tester')
  87  |     await page.fill('input[name="businessName"]', 'Forgot Inc')
  88  |     await page.fill('input[name="email"]', email)
  89  |     await page.fill('input[name="password"]', 'InitialPassword123!')
  90  |     await page.check('input[name="termsAccepted"]')
  91  |     await page.click('button[type="submit"]')
  92  |     
  93  |     // Wait for OTP
  94  |     await expect.poll(async () => {
  95  |       await page.request.get('/api/internal/cron/outbox-processor', {
  96  |         headers: { Authorization: `Bearer ${process.env.CRON_SECRET || 'test_cron_secret'}` }
  97  |       })
  98  |       return getOtpForEmail(email)
  99  |     }, { timeout: 30000 }).toBeTruthy()
  100 |     const regOtpData = getOtpForEmail(email)
  101 |     await page.fill('input[name="otpCode"]', regOtpData!.otp)
  102 |     await page.click('button[type="submit"]')
  103 |     await expect(page).toHaveURL(/\/portal/, { timeout: 30000 })
  104 |     
  105 |     if (fs.existsSync(regOtpData!.filePath)) fs.unlinkSync(regOtpData!.filePath)
  106 | 
  107 |     // 1. Visit Forgot Password
  108 |     await page.goto('/forgot-password')
> 109 |     await expect(page.locator('h2')).toContainText('نسيت كلمة المرور؟')
      |                                      ^ Error: expect(locator).toContainText(expected) failed
  110 | 
  111 |     // 2. Request Reset
  112 |     await page.fill('input[name="email"]', email)
  113 |     await page.click('button[type="submit"]')
  114 | 
  115 |     // 3. Verify OTP screen
  116 |     await expect(page.locator('h2')).toContainText('تحقق من بريدك الإلكتروني', { timeout: 30000 })
  117 | 
  118 |     // 4. Get OTP
  119 |     await expect.poll(async () => {
  120 |       await page.request.get('/api/internal/cron/outbox-processor', {
  121 |         headers: { Authorization: `Bearer ${process.env.CRON_SECRET || 'test_cron_secret'}` }
  122 |       })
  123 |       return getOtpForEmail(email)
  124 |     }, { timeout: 30000 }).toBeTruthy()
  125 |     const resetOtpData = getOtpForEmail(email)
  126 |     const otp = resetOtpData!.otp
  127 |     expect(otp).toMatch(/^\d{6}$/)
  128 |     
  129 |     if (fs.existsSync(resetOtpData!.filePath)) fs.unlinkSync(resetOtpData!.filePath)
  130 | 
  131 |     // 5. Submit OTP
  132 |     await page.fill('input[name="otpCode"]', otp)
  133 |     await page.click('button[type="submit"]')
  134 | 
  135 |     // 6. Enter new password
  136 |     await expect(page.locator('h2')).toContainText('تعيين كلمة مرور جديدة', { timeout: 30000 })
  137 |     await page.fill('input[name="password"]', 'NewStrongPassword456!')
  138 |     await page.click('button[type="submit"]')
  139 | 
  140 |     // 7. Success
  141 |     await expect(page.locator('h2')).toContainText('تمت إعادة تعيين كلمة المرور', { timeout: 30000 })
  142 |   })
  143 | })
  144 | 
```