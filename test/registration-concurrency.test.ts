import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { startRegistration, completeRegistration } from '../src/modules/auth/application/registration-service'
import { clearTestMailbox, getCapturedOtp } from './test-mail-helper'
import crypto from 'crypto'

process.env.APP_ENV = 'test'
process.env.TEST_RUN_ID = 'concurrency-run'
process.env.TEST_WORKER_ID = 'concurrency-worker'
process.env.REGISTRATION_ENCRYPTION_KEY = '00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff'

const globalPrisma = new PrismaClient()

describe('Registration Concurrency Proof', () => {
  beforeAll(async () => {
    // Need a client tenant role seeded
    const tenant = await globalPrisma.tenant.findFirst({ where: { kind: 'CLIENT' } })
    if (!tenant) {
      await globalPrisma.tenant.create({
        data: {
          name: 'Default Test',
          slug: 'test-zooma-local',
          kind: 'CLIENT'
        }
      })
    }
    
    await globalPrisma.legalDocument.upsert({
      where: { documentType_version: { documentType: 'TERMS_OF_SERVICE', version: '1.0' } },
      create: { documentType: 'TERMS_OF_SERVICE', version: '1.0', contentHtml: 'Terms', active: true, publishedAt: new Date() },
      update: { active: true }
    })
    await globalPrisma.legalDocument.upsert({
      where: { documentType_version: { documentType: 'PRIVACY_POLICY', version: '1.0' } },
      create: { documentType: 'PRIVACY_POLICY', version: '1.0', contentHtml: 'Privacy', active: true, publishedAt: new Date() },
      update: { active: true }
    })
    
    // Ensure CLIENT_OWNER role exists
    const role = await globalPrisma.role.findFirst({ where: { name: 'CLIENT_OWNER' } })
    if (!role) {
      await globalPrisma.role.create({
        data: {
          name: 'CLIENT_OWNER',
          description: 'Client Owner'
        }
      })
    }
  })

  afterAll(async () => {
    clearTestMailbox()
    await globalPrisma.user.deleteMany({ where: { email: { startsWith: 'concurrent' } } })
    await globalPrisma.user.deleteMany({ where: { email: { startsWith: 'rollback' } } })
    await globalPrisma.clientProfile.deleteMany({ where: { tenant: { name: { startsWith: 'client-' } } } })
    await globalPrisma.tenant.deleteMany({ where: { name: { startsWith: 'client-' } } })
    await globalPrisma.$disconnect()
  })

  it('Concurrent registrations for the same pending registration should strictly allow one success', async () => {
    const email = `concurrent_${Date.now()}@zooma.local`
    
    // Start registration to get a valid challenge ID
    const startRes = await startRegistration({
      email,
      password: 'StrongPassword123!',
      fullName: 'Concurrent Test',
      businessName: 'Business Test',
      termsAccepted: true
    }, '127.0.0.1', 'TestRunner')
    
    expect(startRes.isExisting).toBe(false)
    const challengeId = startRes.challengeId
    expect(challengeId).toBeDefined()
    
    const rolesBefore = await globalPrisma.role.count()

    const otp = await getCapturedOtp(email)
    expect(otp).toBeDefined()

    // Create two completely independent Prisma clients to guarantee separate DB connections
    const prisma1 = new PrismaClient()
    const prisma2 = new PrismaClient()

    // We will use a barrier to synchronize both connections exactly before the transaction updates PendingRegistration
    let barrierCount = 0
    let releaseBarrier: () => void
    const barrierPromise = new Promise<void>(resolve => {
      releaseBarrier = resolve
    })

    const createInterceptor = (client: PrismaClient) => {
      return client.$extends({
        query: {
          pendingRegistration: {
            async updateMany({ args, query }) {
              barrierCount++
              if (barrierCount === 2) {
                // Both clients have reached the updateMany query inside the transaction
                releaseBarrier()
              }
              await barrierPromise
              return query(args)
            }
          }
        }
      })
    }

    const interceptedDb1 = createInterceptor(prisma1)
    const interceptedDb2 = createInterceptor(prisma2)

    // Fire both completions
    const results = await Promise.allSettled([
      completeRegistration(challengeId as string, otp as string, '127.0.0.1', interceptedDb1 as unknown as PrismaClient),
      completeRegistration(challengeId as string, otp as string, '127.0.0.1', interceptedDb2 as unknown as PrismaClient)
    ])

    const fulfilled = results.filter(r => r.status === 'fulfilled')
    const rejected = results.filter(r => r.status === 'rejected')

    // Disconnect independent clients
    await prisma1.$disconnect()
    await prisma2.$disconnect()

    // Assert exactly 1 succeeded and 1 failed
    expect(fulfilled.length).toBe(1)
    expect(rejected.length).toBe(1)

    const errorMsg = (rejected[0] as PromiseRejectedResult).reason.message
    expect(errorMsg).toMatch(/CONCURRENCY_ERROR: Registration already completed|EMAIL_EXISTS_TRANSACTION|Unique constraint/)

    // Assert exact DB state
    const users = await globalPrisma.user.findMany({ where: { email } })
    expect(users.length).toBe(1)
    
    const tenants = await globalPrisma.tenant.findMany({ 
      where: { memberships: { some: { userId: users[0].id } } }
    })
    expect(tenants.length).toBe(1)
    expect(tenants[0].kind).toBe('CLIENT')

    const profiles = await globalPrisma.clientProfile.findMany({ where: { tenantId: tenants[0].id } })
    expect(profiles.length).toBe(1)

    const memberships = await globalPrisma.membership.findMany({ where: { userId: users[0].id } })
    expect(memberships.length).toBe(1)

    const membershipRoles = await globalPrisma.membershipRole.findMany({ where: { membershipId: memberships[0].id } })
    expect(membershipRoles.length).toBe(1)

    // Verify it used the canonical role, not a newly created one
    const canonicalRole = await globalPrisma.role.findFirst({ where: { name: 'CLIENT_OWNER' } })
    expect(membershipRoles[0].roleId).toBe(canonicalRole!.id)
    
    // Explicitly assert NO NEW ROLES CREATED
    const rolesAfter = await globalPrisma.role.count()
    expect(rolesAfter).toBe(rolesBefore)

    const challenges = await globalPrisma.securityChallenge.findMany({ where: { id: challengeId } })
    expect(challenges[0].consumedAt).not.toBeNull()

    const pending = await globalPrisma.pendingRegistration.findMany({ where: { challengeId } })
    expect(pending[0].completedAt).not.toBeNull()
  }, 30000)

  it('Transaction rollback on failure leaves clean state', async () => {
    const email = `rollback_${Date.now()}@zooma.local`
    const startRes = await startRegistration({
      email,
      password: 'StrongPassword123!',
      fullName: 'Rollback Test',
      businessName: 'Business Rollback',
      termsAccepted: true
    }, '127.0.0.1', 'TestRunner')
    
    const challengeId = startRes.challengeId
    const otp = await getCapturedOtp(email)
    expect(otp).toBeDefined()

    // We intentionally rename the CLIENT_OWNER role temporarily to force a failure
    const hiddenName = `CLIENT_OWNER_HIDDEN_${crypto.randomUUID().substring(0, 8)}`
    await globalPrisma.role.updateMany({
      where: { name: 'CLIENT_OWNER' },
      data: { name: hiddenName }
    })

    const prisma1 = new PrismaClient()
    
    await expect(completeRegistration(challengeId as string, otp as string, '127.0.0.1', prisma1))
      .rejects.toThrow('SYSTEM_CONFIGURATION_ERROR: Required role CLIENT_OWNER does not exist')

    await prisma1.$disconnect()

    // Restore role
    await globalPrisma.role.updateMany({
      where: { name: hiddenName },
      data: { name: 'CLIENT_OWNER' }
    })

    // Verify complete rollback
    const users = await globalPrisma.user.findMany({ where: { email } })
    expect(users.length).toBe(0)

    const pending = await globalPrisma.pendingRegistration.findFirst({ where: { challengeId } })
    expect(pending!.completedAt).toBeNull() // Left unmodified because tx rolled back
  })
})
