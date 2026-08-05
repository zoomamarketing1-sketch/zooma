import { PrismaClient } from '@prisma/client';
import { releaseTestDatabaseLock } from '../scripts/test/database-safety';

export default async function globalTeardown() {
  if (!process.env.TEST_RUN_ID || process.env.TEST_SUITE !== 'playwright') return;

  const prisma = new PrismaClient();
  try {
    // Release the database lock so other runs can use it
    await releaseTestDatabaseLock(prisma, process.env.TEST_SUITE, process.env.TEST_RUN_ID);
    console.log('[Playwright Global Teardown] Released database lock successfully.');
  } catch (error) {
    console.error('[Playwright Global Teardown Failed]', error);
  } finally {
    await prisma.$disconnect();
  }
}
