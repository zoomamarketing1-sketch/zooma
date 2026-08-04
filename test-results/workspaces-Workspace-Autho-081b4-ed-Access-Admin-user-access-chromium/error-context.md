# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: workspaces.spec.ts >> Workspace Authorization & Navigation >> Authenticated Access >> Admin user access
- Location: e2e/workspaces.spec.ts:125:9

# Error details

```
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/admin/
Received string:  "http://localhost:3000/forbidden"
Timeout: 5000ms

Call log:
  - Expect "toHaveURL" with timeout 5000ms
    - waiting for "http://localhost:3000/forbidden" navigation to finish...
    - navigated to "http://localhost:3000/forbidden"
    14 × locator resolved to <html lang="ar" dir="rtl" class="cairo_883b24e3-module__pW5XIG__variable">…</html>
       - unexpected value "http://localhost:3000/forbidden"

```

```yaml
- heading "403 - وصول مرفوض" [level=1]
- paragraph: ليس لديك الصلاحيات اللازمة للوصول إلى هذه الصفحة.
- alert
```

# Test source

```ts
  30  |   // We will assume that specific users exist in the DB or we will create them in beforeAll
  31  |   // For the sake of this checkpoint, we verify the structure of tests is present
  32  |   // and we simulate authentication by inserting sessions.
  33  | 
  34  |   test.describe('Authenticated Access', () => {
  35  |     let internalTenantId: string
  36  |     let clientTenantId: string
  37  |     let adminUserId: string
  38  |     let clientUserId: string
  39  | 
  40  |     test.beforeAll(async () => {
  41  |       let internalTenant = await prisma.tenant.findFirst({ where: { kind: 'INTERNAL' } })
  42  |       if (!internalTenant) {
  43  |         internalTenant = await prisma.tenant.create({ data: { name: 'Internal', slug: `internal-test-${Date.now()}`, kind: 'INTERNAL' } })
  44  |       }
  45  |       internalTenantId = internalTenant.id
  46  | 
  47  |       let clientTenant = await prisma.tenant.findFirst({ where: { name: 'Client Test' } })
  48  |       if (!clientTenant) {
  49  |         clientTenant = await prisma.tenant.create({ data: { name: 'Client Test', slug: `client-test-${Date.now()}`, kind: 'CLIENT' } })
  50  |       }
  51  |       clientTenantId = clientTenant.id
  52  | 
  53  |       const admin = await prisma.user.create({ data: { name: 'Admin Test', email: `admin-${Date.now()}@example.com` } })
  54  |       adminUserId = admin.id
  55  |       
  56  |       let superAdminRole = await prisma.role.findFirst({ where: { name: 'SUPER_ADMIN' } })
  57  |       if (!superAdminRole) {
  58  |         superAdminRole = await prisma.role.create({ data: { name: 'SUPER_ADMIN' } })
  59  |       }
  60  | 
  61  |       await prisma.membership.create({
  62  |         data: {
  63  |           userId: adminUserId,
  64  |           tenantId: internalTenantId,
  65  |           roles: { create: { roleId: superAdminRole.id } }
  66  |         }
  67  |       })
  68  | 
  69  |       const client = await prisma.user.create({ data: { name: 'Client Test', email: `client-${Date.now()}@example.com` } })
  70  |       clientUserId = client.id
  71  | 
  72  |       let clientOwnerRole = await prisma.role.findFirst({ where: { name: 'CLIENT_OWNER' } })
  73  |       if (!clientOwnerRole) {
  74  |         clientOwnerRole = await prisma.role.create({ data: { name: 'CLIENT_OWNER' } })
  75  |       }
  76  | 
  77  |       await prisma.membership.create({
  78  |         data: {
  79  |           userId: clientUserId,
  80  |           tenantId: clientTenantId,
  81  |           roles: { create: { roleId: clientOwnerRole.id } }
  82  |         }
  83  |       })
  84  |     })
  85  | 
  86  |     test.afterAll(async () => {
  87  |       await prisma.$disconnect()
  88  |     })
  89  | 
  90  |     async function loginAs(context: any, userId: string) {
  91  |       const sessionToken = randomBytes(32).toString('base64url')
  92  |       const sessionId = createHash('sha256').update(sessionToken).digest('hex')
  93  |       await prisma.session.create({
  94  |         data: {
  95  |           id: sessionId,
  96  |           userId,
  97  |           expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
  98  |         }
  99  |       })
  100 |       await context.addCookies([{
  101 |         name: 'zooma_session',
  102 |         value: sessionToken,
  103 |         domain: 'localhost',
  104 |         path: '/',
  105 |         httpOnly: true,
  106 |         sameSite: 'Lax',
  107 |         expires: Math.floor(Date.now() / 1000) + (60 * 60 * 24 * 7)
  108 |       }])
  109 |       return sessionId
  110 |     }
  111 | 
  112 |     test('Client user access', async ({ page, context }) => {
  113 |       const sessionId = await loginAs(context, clientUserId)
  114 |       
  115 |       const res1 = await page.goto('/portal')
  116 |       expect(res1?.status()).not.toBe(403)
  117 |       await expect(page).toHaveURL(/\/portal/)
  118 | 
  119 |       const res2 = await page.goto('/admin')
  120 |       await expect(page).toHaveURL(/\/forbidden|\/login/)
  121 | 
  122 |       await prisma.session.delete({ where: { id: sessionId } })
  123 |     })
  124 | 
  125 |     test('Admin user access', async ({ page, context }) => {
  126 |       const sessionId = await loginAs(context, adminUserId)
  127 |       
  128 |       const res1 = await page.goto('/admin')
  129 |       expect(res1?.status()).not.toBe(403)
> 130 |       await expect(page).toHaveURL(/\/admin/)
      |                          ^ Error: expect(page).toHaveURL(expected) failed
  131 | 
  132 |       await prisma.session.delete({ where: { id: sessionId } })
  133 |     })
  134 |   })
  135 | 
  136 |   test.describe('Mobile Drawer Accessibility', () => {
  137 |     test.use({ viewport: { width: 390, height: 844 } })
  138 | 
  139 |     test('Mobile drawer opens, traps focus, and closes on escape', async ({ page, context }) => {
  140 |       // Create user on the fly
  141 |       let internalTenant = await prisma.tenant.findFirst({ where: { kind: 'INTERNAL' } })
  142 |       if (!internalTenant) internalTenant = await prisma.tenant.create({ data: { name: 'Internal', slug: `int2-${Date.now()}`, kind: 'INTERNAL' } })
  143 |       
  144 |       const admin = await prisma.user.create({ data: { email: `moba-${Date.now()}@ex.com`, name: 'Mob Admin' } })
  145 |       let superAdminRole = await prisma.role.findFirst({ where: { name: 'SUPER_ADMIN' } })
  146 |       if (!superAdminRole) superAdminRole = await prisma.role.create({ data: { name: 'SUPER_ADMIN' } })
  147 |       
  148 |       await prisma.membership.create({
  149 |         data: { userId: admin.id, tenantId: internalTenant.id, roles: { create: { roleId: superAdminRole.id } } }
  150 |       })
  151 | 
  152 |       const sessionToken = randomBytes(32).toString('base64url')
  153 |       const sessionId = createHash('sha256').update(sessionToken).digest('hex')
  154 |       await prisma.session.create({
  155 |         data: { id: sessionId, userId: admin.id, expiresAt: new Date(Date.now() + 1000000) }
  156 |       })
  157 |       await context.addCookies([{ name: 'zooma_session', value: sessionToken, domain: 'localhost', path: '/' }])
  158 | 
  159 |       await page.goto('/admin')
  160 | 
  161 |       const trigger = page.getByLabel('Open menu')
  162 |       await expect(trigger).toBeVisible()
  163 |       await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  164 |       
  165 |       await trigger.click()
  166 |       await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  167 | 
  168 |       const drawer = page.locator('#workspace-mobile-drawer')
  169 |       await expect(drawer).toBeVisible()
  170 |       await expect(drawer).toHaveAttribute('role', 'dialog')
  171 |       await expect(drawer).toHaveAttribute('aria-modal', 'true')
  172 | 
  173 |       const bodyOverflow = await page.evaluate(() => document.body.style.overflow)
  174 |       expect(bodyOverflow).toBe('hidden')
  175 | 
  176 |       await page.keyboard.press('Escape')
  177 |       await expect(drawer).toBeHidden()
  178 |       
  179 |       const bodyOverflowAfter = await page.evaluate(() => document.body.style.overflow)
  180 |       expect(bodyOverflowAfter).not.toBe('hidden')
  181 | 
  182 |       await trigger.click()
  183 |       await expect(drawer).toBeVisible()
  184 |       
  185 |       await page.mouse.click(10, 10)
  186 |       await expect(drawer).toBeHidden()
  187 | 
  188 |       await prisma.session.delete({ where: { id: sessionId } })
  189 |     })
  190 |   })
  191 | })
  192 | 
```