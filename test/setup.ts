import { beforeAll, afterAll } from 'vitest'
import { prisma } from '@/lib/db/prisma'

beforeAll(async () => {
  if (!process.env.TEST_WORKER_ID) {
    process.env.TEST_WORKER_ID = process.env.VITEST_WORKER_ID || '1'
  }
  // Database reset and lock are now handled by global-setup.ts
})

afterAll(async () => {
  await prisma.$disconnect()
})
