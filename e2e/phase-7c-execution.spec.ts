import { test, expect } from '@playwright/test'
import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()

interface E2EFixtures {
  runId: string
  ownerAId: string
  clientATenantId: string
  internalAdminUserId: string
  internalAdminSessionToken: string
  [key: string]: string
}

function loadFixtures(): E2EFixtures {
  const fixturePath = path.join(process.cwd(), '.storage', 'e2e-fixtures.json')
  if (!fs.existsSync(fixturePath)) {
    throw new Error(`FIXTURE MISSING: ${fixturePath}`)
  }
  return JSON.parse(fs.readFileSync(fixturePath, 'utf-8'))
}

test.describe('Phase 7C: Staff Collaboration and Execution', () => {
  let fixtures: E2EFixtures
  let projectId: string
  let taskId: string
  let handoffId: string

  test.beforeAll(async () => {
    fixtures = loadFixtures()

    // Create a project for tests
    const project = await prisma.project.create({
      data: {
        tenantId: fixtures.clientATenantId,
        name: `Phase 7C Test Project ${fixtures.runId}`,
        status: 'ONBOARDING'
      }
    })
    projectId = project.id
  })

  test.afterAll(async () => {
    await prisma.$disconnect()
  })

  test('Create Task (API)', async ({ request }) => {
    const res = await request.post('/api/execution/tasks', {
      headers: {
        Cookie: `zooma_session=${fixtures.internalAdminSessionToken}`
      },
      data: {
        projectId,
        title: 'Design Logo',
        description: 'Need a vector logo',
        priority: 'HIGH',
        estimatedEffort: 5
      }
    })
    
    expect(res.status()).toBe(200)
    const task = await res.json()
    expect(task.title).toBe('Design Logo')
    expect(task.status).toBe('BACKLOG')
    expect(task.priority).toBe('HIGH')
    taskId = task.id
  })

  test('Update Task Status (API) to READY', async ({ request }) => {
    const res = await request.put('/api/execution/tasks', {
      headers: {
        Cookie: `zooma_session=${fixtures.internalAdminSessionToken}`
      },
      data: {
        taskId,
        status: 'READY',
        expectedVersion: 1
      }
    })
    
    expect(res.status()).toBe(200)
    const task = await res.json()
    expect(task.status).toBe('READY')
    expect(task.version).toBe(2)
  })

  test('Request Handoff (API)', async ({ request }) => {
    const res = await request.post('/api/execution/handoffs', {
      headers: {
        Cookie: `zooma_session=${fixtures.internalAdminSessionToken}`
      },
      data: {
        workType: 'TASK',
        workId: taskId,
        toUserId: fixtures.ownerAId // sending to another staff/owner for test
      }
    })
    
    expect(res.status()).toBe(200)
    const handoff = await res.json()
    expect(handoff.status).toBe('REQUESTED')
    expect(handoff.workId).toBe(taskId)
    handoffId = handoff.id
  })

  test('Accept Handoff (API)', async ({ request }) => {
    const res = await request.put('/api/execution/handoffs', {
      headers: {
        Cookie: `zooma_session=${fixtures.internalAdminSessionToken}` // Pretend admin accepts it for test
      },
      data: {
        handoffId,
        expectedVersion: 1
      }
    })
    
    // Admin was not the target toUserId (which was ownerAId), so it should fail
    expect(res.status()).toBe(400)
    const error = await res.json()
    expect(error.error).toBe('Not authorized to accept this handoff')
  })
})
