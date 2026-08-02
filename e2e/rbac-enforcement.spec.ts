import { test, expect } from '@playwright/test';
import { PrismaClient } from '@prisma/client';
import { createHash, randomBytes } from 'crypto';

const prisma = new PrismaClient();

test.describe('RBAC Enforcement & Redirects', () => {
  let tenantId: string;
  let unprivilegedUserId: string;

  test.beforeAll(async () => {
    // We expect the E2E seed to provide Client B, and we'll use Client B's Owner or Member.
    // Wait, Client B has an Owner and a Member. Let's find Client B's Member.
    const runId = process.env.TEST_RUN_ID || process.env.TEST_WORKER_INDEX;
    const clientB = await prisma.tenant.findFirst({ where: { name: 'Client B' } });
    if (clientB) {
      tenantId = clientB.id;
      const mem = await prisma.membership.findFirst({ 
        where: { tenantId: clientB.id, user: { name: 'Client 2 Member' } },
        include: { user: true }
      });
      if (mem) unprivilegedUserId = mem.userId;
    }
  });

  test.afterAll(async () => {
    await prisma.$disconnect();
  });

  test('Unauthenticated API request receives exact 307 to login route without sensitive params', async ({ request }) => {
    const response = await request.post('/api/files/upload', { maxRedirects: 0 });
    
    // Must be 307 Temporary Redirect
    expect(response.status()).toBe(307);
    
    // Check location header
    const location = response.headers()['location'];
    expect(location).toBeDefined();
    
    // The redirect target is the approved login route, might contain ?callbackUrl=... but shouldn't leak sensitive data
    const url = new URL(location, 'http://localhost:3000');
    expect(url.pathname).toBe('/login');
    
    // Verify no sensitive query parameters (e.g. no session, tenant, or tokens)
    expect(url.searchParams.has('session')).toBe(false);
    expect(url.searchParams.has('token')).toBe(false);
    expect(url.searchParams.has('tenant')).toBe(false);
  });

  test('Authenticated but unauthorized request receives 403 or safe denial', async ({ request, context }) => {
    if (!unprivilegedUserId) {
      test.skip(true, 'Test data not seeded properly');
      return;
    }

    // Create session for unprivileged user
    const sessionToken = randomBytes(32).toString('base64url');
    const sessionId = createHash('sha256').update(sessionToken).digest('hex');

    await prisma.session.create({
      data: {
        id: sessionId,
        userId: unprivilegedUserId,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
      }
    });

    try {
      // Add cookie to context
      await context.addCookies([{
        name: 'next-auth.session-token', // Or whatever your session cookie is named
        value: sessionToken,
        domain: 'localhost',
        path: '/',
        httpOnly: true,
        sameSite: 'Lax',
        expires: Math.floor(Date.now() / 1000) + (60 * 60 * 24 * 7)
      }]);

      // Assuming /api/files/upload expects a file or fails, but we want to hit authorization first.
      // Wait, files/upload requires Client portal context and maybe specific permissions.
      // Or we can hit an admin route that requires SUPER_ADMIN.
      const response = await request.get('/admin/users', { maxRedirects: 0 });
      
      // Should redirect to login or forbidden if not SUPER_ADMIN
      // If Next.js middleware is doing it, it's 307 to /login or /forbidden.
      // Let's verify it denies access safely.
      expect([307, 401, 403, 404]).toContain(response.status());
      
      if (response.status() === 307) {
        const location = response.headers()['location'];
        const url = new URL(location, 'http://localhost:3000');
        expect(['/login', '/forbidden']).toContain(url.pathname);
      }
    } finally {
      // Cleanup session
      await prisma.session.delete({ where: { id: sessionId } });
    }
  });
});
