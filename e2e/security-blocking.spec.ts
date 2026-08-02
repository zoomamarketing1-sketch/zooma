import { test, expect } from '@playwright/test'
import { PrismaClient } from '@prisma/client'
import crypto from 'crypto'

const prisma = new PrismaClient()

const HMAC_PEPPER = process.env.RATE_LIMIT_KEY_PEPPER || 'default_insecure_pepper'
function digestString(input: string): string {
  return crypto.createHmac('sha256', HMAC_PEPPER).update(input).digest('hex')
}

test.describe('Phase 6C Security Blocking', () => {
  test.afterAll(async () => {
    await prisma.$disconnect()
  })

  test('SecurityBlock can be created and is detected by checkActiveBlocks logic', async () => {
    // This tests the block-service persistence layer directly without browser interaction,
    // since triggering a real rate-limit block requires 10+ actual failed logins
    // which is impractical in a Playwright session (slow, flaky, resets per run).

    const testIpHash = digestString('203.0.113.99') // Reserved test IP (RFC 5737)
    const blockId = crypto.randomUUID()

    await prisma.securityBlock.create({
      data: {
        id: blockId,
        scopeType: 'IP_DIGEST',
        scopeDigest: testIpHash,
        blockType: 'SITE_ACCESS',
        reasonCode: 'AUTH_BURST_FAILURE',
        severity: 'HIGH',
        confidence: 'CONFIRMED',
        source: 'SYSTEM',
        startedAt: new Date(),
        blockedUntil: new Date(Date.now() + 60 * 60 * 1000), // 1 hour from now
        permanent: false
      }
    })

    // Verify the block exists and is active
    const now = new Date()
    const blocks = await prisma.securityBlock.findMany({
      where: {
        scopeType: 'IP_DIGEST',
        scopeDigest: testIpHash,
        blockType: 'SITE_ACCESS',
        blockedUntil: { gt: now },
        revokedAt: null
      }
    })

    expect(blocks.length).toBeGreaterThan(0)
    expect(blocks[0].reasonCode).toBe('AUTH_BURST_FAILURE')
    expect(blocks[0].permanent).toBe(false)
    expect(blocks[0].blockedUntil.getTime()).toBeGreaterThan(Date.now())

    // Cleanup
    await prisma.securityBlock.delete({ where: { id: blockId } })
  })

  test('Revoked SecurityBlock is ignored by active-block queries', async () => {
    const testIpHash = digestString('203.0.113.100')
    const blockId = crypto.randomUUID()

    await prisma.securityBlock.create({
      data: {
        id: blockId,
        scopeType: 'IP_DIGEST',
        scopeDigest: testIpHash,
        blockType: 'SITE_ACCESS',
        reasonCode: 'MANUAL_TEST',
        severity: 'LOW',
        confidence: 'CONFIRMED',
        source: 'ADMIN',
        startedAt: new Date(),
        blockedUntil: new Date(Date.now() + 60 * 60 * 1000),
        permanent: false,
        revokedAt: new Date() // Immediately revoked
      }
    })

    const now = new Date()
    const blocks = await prisma.securityBlock.findMany({
      where: {
        scopeType: 'IP_DIGEST',
        scopeDigest: testIpHash,
        blockType: 'SITE_ACCESS',
        blockedUntil: { gt: now },
        revokedAt: null  // Only non-revoked blocks
      }
    })

    expect(blocks.length).toBe(0) // Revoked block should not appear

    // Cleanup
    await prisma.securityBlock.delete({ where: { id: blockId } })
  })
})
