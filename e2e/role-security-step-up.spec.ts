import { test, expect } from '@playwright/test'
import { PrismaClient } from '@prisma/client'
import { createHash, randomBytes } from 'crypto'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()

// Fixture type — must match seed-e2e.ts output exactly
interface E2EFixtures {
  runId: string
  internalAdminUserId: string
  internalAdminMembershipId: string
  internalAdminSessionId: string
  internalAdminSessionToken: string
  internalAdminEmail: string
  [key: string]: string
}

function loadFixtures(): E2EFixtures {
  const fixturePath = path.join(process.cwd(), '.storage', 'e2e-fixtures.json')
  if (!fs.existsSync(fixturePath)) {
    throw new Error(`FIXTURE MISSING: ${fixturePath} does not exist. Run the E2E seed first.`)
  }
  const raw = fs.readFileSync(fixturePath, 'utf-8')
  const fixtures = JSON.parse(raw) as E2EFixtures
  
  // Fail immediately if any required step-up field is missing
  const required = [
    'runId',
    'internalAdminUserId',
    'internalAdminMembershipId',
    'internalAdminSessionId',
    'internalAdminSessionToken',
    'internalAdminEmail',
  ] as const
  
  for (const field of required) {
    if (!fixtures[field]) {
      throw new Error(`FIXTURE INVALID: Required field '${field}' is missing or empty in ${fixturePath}`)
    }
  }
  
  return fixtures
}

test.describe('Role Security and Step-Up', () => {
  let fixtures: E2EFixtures

  test.beforeAll(async () => {
    // Load fixtures — throws (not skips) if missing or invalid
    fixtures = loadFixtures()
    
    // Verify the current run ID matches what the environment expects
    const envRunId = process.env.TEST_RUN_ID
    if (envRunId && fixtures.runId !== envRunId) {
      throw new Error(
        `FIXTURE MISMATCH: Fixture runId '${fixtures.runId}' does not match TEST_RUN_ID '${envRunId}'. Re-run E2E seed.`
      )
    }
    
    // Verify the admin user exists and has exactly one matching membership
    const memberships = await prisma.membership.findMany({
      where: { userId: fixtures.internalAdminUserId, active: true }
    })
    if (memberships.length === 0) {
      throw new Error(`FIXTURE INVALID: internalAdminUserId '${fixtures.internalAdminUserId}' has no active memberships`)
    }
    if (memberships.filter(m => m.id === fixtures.internalAdminMembershipId).length === 0) {
      throw new Error(`FIXTURE INVALID: internalAdminMembershipId '${fixtures.internalAdminMembershipId}' not found for user`)
    }
    
    // Verify the session exists and has expired mfaAssuranceExpiresAt
    const session = await prisma.session.findUnique({
      where: { id: fixtures.internalAdminSessionId }
    })
    if (!session) {
      throw new Error(`FIXTURE INVALID: Session '${fixtures.internalAdminSessionId}' not found`)
    }
    if (!session.mfaAssuranceExpiresAt || session.mfaAssuranceExpiresAt > new Date()) {
      throw new Error(
        `FIXTURE INVALID: Session mfaAssuranceExpiresAt is not expired. Value: ${session.mfaAssuranceExpiresAt}`
      )
    }
  })

  test.afterAll(async () => {
    await prisma.$disconnect()
  })

  test('Unauthenticated request redirects to login', async ({ context }) => {
    // No session cookie
    const req = await context.request.post('/api/admin/security/sensitive-action', {
      maxRedirects: 0
    })
    // Middleware redirects unauthenticated requests away from /admin/* paths.
    // API routes are excluded from middleware matcher, so the route handler
    // calls requireAdminContext which calls validateSession → returns null → redirect('/login')
    // Next.js throws NEXT_REDIRECT which surfaces as 307
    expect([307, 302]).toContain(req.status())
    const location = req.headers()['location']
    expect(location).toBeTruthy()
    expect(location).toContain('/login')
    // Must not expose session tokens, user IDs, or any sensitive params
    expect(location).not.toContain('token')
    expect(location).not.toContain('userId')
    expect(location).not.toContain('sessionId')
  })

  test('Authenticated authorized employee with expired step-up assurance is redirected to step-up', async ({ context }) => {
    // Use the pre-seeded session which has expired mfaAssuranceExpiresAt
    await context.addCookies([{
      name: 'zooma_session',
      value: fixtures.internalAdminSessionToken,
      url: 'http://localhost:3000',
      httpOnly: true,
      sameSite: 'Lax',
      expires: Math.floor(Date.now() / 1000) + 86400
    }])

    const req = await context.request.post('/api/admin/security/sensitive-action', {
      maxRedirects: 0
    })

    // Must redirect to the step-up page — NOT any arbitrary 307
    expect(req.status()).toBe(307)
    const location = req.headers()['location']
    expect(location).toBeTruthy()
    expect(location).toContain('/admin/mfa/step-up')
    // No sensitive parameters leaked
    expect(location).not.toMatch(/token|sessionId|userId|apiKey|secret|digest/i)
  })

  test('Authenticated employee without admin.security.manage permission is denied', async ({ context }) => {
    // Create a user with NO permissions (empty role membership)
    const noPermUser = await prisma.user.create({
      data: { email: `no_perm_${Date.now()}@test.zooma.local`, name: 'No Perm User' }
    })
    const noPermToken = randomBytes(32).toString('base64url')
    const noPermSessionId = createHash('sha256').update(noPermToken).digest('hex')
    await prisma.session.create({
      data: {
        id: noPermSessionId,
        userId: noPermUser.id,
        expiresAt: new Date(Date.now() + 86400000),
        mfaAssuranceExpiresAt: new Date(Date.now() + 86400000), // valid step-up
      }
    })

    await context.addCookies([{
      name: 'zooma_session',
      value: noPermToken,
      url: 'http://localhost:3000',
      httpOnly: true,
      sameSite: 'Lax',
      expires: Math.floor(Date.now() / 1000) + 86400
    }])

    const req = await context.request.post('/api/admin/security/sensitive-action', {
      maxRedirects: 0
    })

    // Should be denied — either 307 to /forbidden, or 403
    // requireAdminContext checks: 1) session valid ✓, 2) IP block ✓, 3) internal membership → NONE → redirect('/forbidden')
    expect([307, 302, 403]).toContain(req.status())
    if ([307, 302].includes(req.status())) {
      const location = req.headers()['location']
      // Must redirect to forbidden — not to step-up (which would be wrong)
      expect(location).toContain('/forbidden')
    }

    // Cleanup
    await prisma.session.delete({ where: { id: noPermSessionId } }).catch(() => {})
    await prisma.user.delete({ where: { id: noPermUser.id } }).catch(() => {})
  })

  test('Authenticated authorized employee with valid step-up assurance succeeds', async ({ context }) => {
    // Create a fresh session with VALID (not expired) mfaAssuranceExpiresAt
    // Reuse the same admin user but create a new session with valid assurance
    const validToken = randomBytes(32).toString('base64url')
    const validSessionId = createHash('sha256').update(validToken).digest('hex')
    await prisma.session.create({
      data: {
        id: validSessionId,
        userId: fixtures.internalAdminUserId,
        expiresAt: new Date(Date.now() + 86400000),
        mfaAssuranceExpiresAt: new Date(Date.now() + 86400000), // valid for 24h
      }
    })

    await context.addCookies([{
      name: 'zooma_session',
      value: validToken,
      url: 'http://localhost:3000',
      httpOnly: true,
      sameSite: 'Lax',
      expires: Math.floor(Date.now() / 1000) + 86400
    }])

    const req = await context.request.post('/api/admin/security/sensitive-action', {
      maxRedirects: 0
    })

    // Should succeed with 200
    expect(req.status()).toBe(200)
    const body = await req.json()
    expect(body.success).toBe(true)
    expect(body.userId).toBe(fixtures.internalAdminUserId)

    // Cleanup
    await prisma.session.delete({ where: { id: validSessionId } }).catch(() => {})
  })
})
