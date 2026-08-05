import { execSync } from 'child_process';
import { PrismaClient } from '@prisma/client';
import { assertSafeTestDatabase } from '../scripts/test/database-safety';

export default async function globalSetup() {
  process.env.APP_ENV = 'test';
  process.env.TEST_SUITE = 'playwright';
  
  const testRunId = process.env.TEST_RUN_ID || `pw-${Date.now()}`;
  process.env.TEST_RUN_ID = testRunId;
  
  const prisma = new PrismaClient();
  
  try {
    console.log(`[Playwright Global Setup] Starting test run ${testRunId}...`);
    
    // Acquire DB lock for safety
    await assertSafeTestDatabase(prisma, process.env.TEST_SUITE, process.env.TEST_RUN_ID);
    console.log('[Playwright Global Setup] Acquired database lock successfully.');

    // Run migrations
    console.log('[Playwright Global Setup] Applying migrations...');
    execSync('npx prisma migrate deploy', { stdio: 'inherit', env: process.env });

    // Seed canonical roles/permissions
    console.log('[Playwright Global Setup] Running canonical seed...');
    execSync('npx tsx prisma/seed.ts', { stdio: 'inherit', env: process.env });

    // Seed E2E deterministic data
    console.log('[Playwright Global Setup] Running E2E specific seed...');
    execSync('npx tsx scripts/test/seed-e2e.ts', { stdio: 'inherit', env: process.env });
    
  } catch (error) {
    console.error('[Playwright Global Setup Failed]', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}
