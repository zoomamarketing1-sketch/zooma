import { describe, it, expect, vi } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { assertSafeTestDatabase } from '../scripts/test/database-safety'

const prisma = new PrismaClient()

describe('Database Safety Module', () => {
  it('rejects if APP_ENV is not test', async () => {
    process.env.APP_ENV = 'development'
    await expect(assertSafeTestDatabase(prisma, 'vitest', '123')).rejects.toThrow('Safety Check Failed: APP_ENV must be "test"')
    process.env.APP_ENV = 'test'
  })

  it('rejects if NODE_ENV is production', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    await expect(assertSafeTestDatabase(prisma, 'vitest', '123')).rejects.toThrow('Safety Check Failed: NODE_ENV cannot be "production"')
    vi.unstubAllEnvs()
  })

  it('rejects unallowed hosts', async () => {
    const originalUrl = process.env.DATABASE_URL
    process.env.DATABASE_URL = 'postgresql://user:pass@172.16.0.5:5432/zooma_vitest_test'
    await expect(assertSafeTestDatabase(prisma, 'vitest', '123')).rejects.toThrow(/not an allowed local test host/)
    process.env.DATABASE_URL = originalUrl
  })
})

  it('rejects concurrent lease attempts', async () => {
    const currentRunId = process.env.TEST_RUN_ID
    if (!currentRunId) throw new Error('Missing TEST_RUN_ID')
    
    // Attempting to acquire the lock for the same suite but different runId should fail
    await expect(assertSafeTestDatabase(prisma, 'vitest', 'different-run-id')).rejects.toThrow(/owned by another run/)
  })
