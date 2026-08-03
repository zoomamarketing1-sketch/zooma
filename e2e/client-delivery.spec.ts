import { test, expect } from '@playwright/test'
import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()
const prisma2 = new PrismaClient()

interface E2EFixtures {
  runId: string
  clientATenantId: string
  ownerAId: string
  internalAdminSessionToken: string
  [key: string]: string
}

function loadFixtures(): E2EFixtures {
  const fixturePath = path.join(process.cwd(), '.storage', 'e2e-fixtures.json')
  if (!fs.existsSync(fixturePath)) {
    throw new Error(`FIXTURE MISSING: ${fixturePath} does not exist.`)
  }
  return JSON.parse(fs.readFileSync(fixturePath, 'utf-8'))
}

test.describe('Client Delivery and Concurrency', () => {
  let fixtures: E2EFixtures

  test.beforeAll(async () => {
    fixtures = loadFixtures()
  })

  test.afterAll(async () => {
    await prisma.$disconnect()
    await prisma2.$disconnect()
  })

  test('Client portal deliverable list loads', async ({ context }) => {
    // Generate a quick mock session for client
    const { randomBytes, createHash } = await import('crypto')
    const token = randomBytes(32).toString('base64url')
    const id = createHash('sha256').update(token).digest('hex')
    
    await prisma.session.create({
      data: {
        id,
        userId: fixtures.ownerAId,
        expiresAt: new Date(Date.now() + 86400000)
      }
    })

    await context.addCookies([{
      name: 'zooma_session',
      value: token,
      url: 'http://localhost:3000',
      httpOnly: true,
      sameSite: 'Lax',
      expires: Math.floor(Date.now() / 1000) + 86400
    }])

    const req = await context.request.get('/portal/project/deliverables')
    expect(req.status()).toBe(200)

    const text = await req.text()
    expect(text).toContain('Project Deliverables')
  })
})
