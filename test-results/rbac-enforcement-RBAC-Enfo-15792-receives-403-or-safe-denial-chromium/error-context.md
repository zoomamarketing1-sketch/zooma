# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: rbac-enforcement.spec.ts >> RBAC Enforcement & Redirects >> Authenticated but unauthorized request receives 403 or safe denial
- Location: e2e/rbac-enforcement.spec.ts:50:7

# Error details

```
Error: expect(received).toContain(expected) // indexOf

Expected value: "/admin/login"
Received array: ["/login", "/forbidden"]
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | import { PrismaClient } from '@prisma/client';
  3   | import { createHash, randomBytes } from 'crypto';
  4   | 
  5   | const prisma = new PrismaClient();
  6   | 
  7   | test.describe('RBAC Enforcement & Redirects', () => {
  8   |   let tenantId: string;
  9   |   let unprivilegedUserId: string;
  10  | 
  11  |   test.beforeAll(async () => {
  12  |     // We expect the E2E seed to provide Client B, and we'll use Client B's Owner or Member.
  13  |     // Wait, Client B has an Owner and a Member. Let's find Client B's Member.
  14  |     const runId = process.env.TEST_RUN_ID || process.env.TEST_WORKER_INDEX;
  15  |     const clientB = await prisma.tenant.findFirst({ where: { name: 'Client B' } });
  16  |     if (clientB) {
  17  |       tenantId = clientB.id;
  18  |       const mem = await prisma.membership.findFirst({ 
  19  |         where: { tenantId: clientB.id, user: { name: 'Client 2 Member' } },
  20  |         include: { user: true }
  21  |       });
  22  |       if (mem) unprivilegedUserId = mem.userId;
  23  |     }
  24  |   });
  25  | 
  26  |   test.afterAll(async () => {
  27  |     await prisma.$disconnect();
  28  |   });
  29  | 
  30  |   test('Unauthenticated API request receives exact 307 to login route without sensitive params', async ({ request }) => {
  31  |     const response = await request.post('/api/files/upload', { maxRedirects: 0 });
  32  |     
  33  |     // Must be 307 Temporary Redirect
  34  |     expect(response.status()).toBe(307);
  35  |     
  36  |     // Check location header
  37  |     const location = response.headers()['location'];
  38  |     expect(location).toBeDefined();
  39  |     
  40  |     // The redirect target is the approved login route, might contain ?callbackUrl=... but shouldn't leak sensitive data
  41  |     const url = new URL(location, 'http://localhost:3000');
  42  |     expect(url.pathname).toBe('/login');
  43  |     
  44  |     // Verify no sensitive query parameters (e.g. no session, tenant, or tokens)
  45  |     expect(url.searchParams.has('session')).toBe(false);
  46  |     expect(url.searchParams.has('token')).toBe(false);
  47  |     expect(url.searchParams.has('tenant')).toBe(false);
  48  |   });
  49  | 
  50  |   test('Authenticated but unauthorized request receives 403 or safe denial', async ({ request, context }) => {
  51  |     if (!unprivilegedUserId) {
  52  |       test.skip(true, 'Test data not seeded properly');
  53  |       return;
  54  |     }
  55  | 
  56  |     // Create session for unprivileged user
  57  |     const sessionToken = randomBytes(32).toString('base64url');
  58  |     const sessionId = createHash('sha256').update(sessionToken).digest('hex');
  59  | 
  60  |     await prisma.session.create({
  61  |       data: {
  62  |         id: sessionId,
  63  |         userId: unprivilegedUserId,
  64  |         expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
  65  |       }
  66  |     });
  67  | 
  68  |     try {
  69  |       // Add cookie to context
  70  |       await context.addCookies([{
  71  |         name: 'next-auth.session-token', // Or whatever your session cookie is named
  72  |         value: sessionToken,
  73  |         domain: 'localhost',
  74  |         path: '/',
  75  |         httpOnly: true,
  76  |         sameSite: 'Lax',
  77  |         expires: Math.floor(Date.now() / 1000) + (60 * 60 * 24 * 7)
  78  |       }]);
  79  | 
  80  |       // Assuming /api/files/upload expects a file or fails, but we want to hit authorization first.
  81  |       // Wait, files/upload requires Client portal context and maybe specific permissions.
  82  |       // Or we can hit an admin route that requires SUPER_ADMIN.
  83  |       const response = await request.get('/admin/users', { maxRedirects: 0 });
  84  |       
  85  |       // Should redirect to login or forbidden if not SUPER_ADMIN
  86  |       // If Next.js middleware is doing it, it's 307 to /login or /forbidden.
  87  |       // Let's verify it denies access safely.
  88  |       expect([307, 401, 403, 404]).toContain(response.status());
  89  |       
  90  |       if (response.status() === 307) {
  91  |         const location = response.headers()['location'];
  92  |         const url = new URL(location, 'http://localhost:3000');
> 93  |         expect(['/login', '/forbidden']).toContain(url.pathname);
      |                                          ^ Error: expect(received).toContain(expected) // indexOf
  94  |       }
  95  |     } finally {
  96  |       // Cleanup session
  97  |       await prisma.session.delete({ where: { id: sessionId } });
  98  |     }
  99  |   });
  100 | });
  101 | 
```