import { test, expect } from '@playwright/test'
import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()

interface E2EFixtures {
  runId: string
  clientATenantId: string
  ownerAId: string
  internalAdminUserId: string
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

test.describe('Designer Workflow and Staff Isolation', () => {
  let fixtures: E2EFixtures

  test.beforeAll(async () => {
    fixtures = loadFixtures()
  })

  test.afterAll(async () => {
    await prisma.$disconnect()
  })

  test('Workload pages load successfully', async ({ context }) => {
    await context.addCookies([{
      name: 'zooma_session',
      value: fixtures.internalAdminSessionToken,
      url: 'http://localhost:3000',
      httpOnly: true,
      sameSite: 'Lax',
      expires: Math.floor(Date.now() / 1000) + 86400
    }])

    const req = await context.request.get('/staff/workload')
    expect(req.status()).toBe(200)

    const text = await req.text()
    expect(text).toContain('Workload Dashboard')
    expect(text).toContain('Active Assignments')
    expect(text).toContain('Open Tasks')
    expect(text).toContain('Pending Deliverables')
  })
})
