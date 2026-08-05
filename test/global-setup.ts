import { PrismaClient } from '@prisma/client'
import { assertSafeTestDatabase, releaseTestDatabaseLock } from '../scripts/test/database-safety'

export async function setup() {
  const prisma = new PrismaClient()
  if (!process.env.TEST_RUN_ID) {
    process.env.TEST_RUN_ID = `vitest-${Date.now()}`;
  }
  process.env.TEST_SUITE = 'vitest'
  process.env.APP_ENV = 'test'
  process.env.OUTBOX_ENCRYPTION_KEY = 'dGVzdC1lbmNyeXB0aW9uLWtleS12ZXJ5LXNlY3VyZQ==' // base64 encoded "test-encryption-key-very-secure"
  
  try {
    await assertSafeTestDatabase(prisma, process.env.TEST_SUITE, process.env.TEST_RUN_ID)
    console.log('Vitest Global Setup: Acquired database lock successfully.')
  } catch (error) {
    console.error('Vitest Global Setup Failed:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

export async function teardown() {
  const prisma = new PrismaClient()
  if (!process.env.TEST_RUN_ID || !process.env.TEST_SUITE) return
  
  try {
    await releaseTestDatabaseLock(prisma, process.env.TEST_SUITE, process.env.TEST_RUN_ID)
    console.log('Vitest Global Teardown: Released database lock successfully.')
  } catch (error) {
    console.error('Vitest Global Teardown Failed:', error)
  } finally {
    await prisma.$disconnect()
  }
}
