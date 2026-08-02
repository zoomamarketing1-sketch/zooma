import { PrismaClient } from '@prisma/client';

export async function assertSafeTestDatabase(prisma: PrismaClient, suiteName: string, runId: string) {
  // 1. Verify Environment Variables
  if (process.env.APP_ENV !== 'test') {
    throw new Error('Safety Check Failed: APP_ENV must be "test"');
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Safety Check Failed: NODE_ENV cannot be "production"');
  }

  // 2. Parse DATABASE_URL
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    throw new Error('Safety Check Failed: DATABASE_URL is not set');
  }
  
  let urlObj;
  try {
    urlObj = new URL(dbUrl);
  } catch (e) {
    throw new Error('Safety Check Failed: Invalid DATABASE_URL');
  }

  const hostname = urlObj.hostname;
  const allowedHosts = ['localhost', '127.0.0.1', 'postgres', 'zooma-test-postgres'];
  if (!allowedHosts.includes(hostname)) {
    throw new Error(`Safety Check Failed: Parsed URL host "${hostname}" is not an allowed local test host`);
  }

  // 3. Check Connected Database
  const result = await prisma.$queryRaw<
    Array<{ db_name: string; current_user: string; server_addr: string; server_port: number }>
  >`
    SELECT
      current_database() as db_name,
      current_user,
      inet_server_addr() as server_addr,
      inet_server_port() as server_port;
  `;

  if (!result || result.length === 0) {
    throw new Error('Safety Check Failed: Could not fetch database details');
  }

  const { db_name } = result[0];
  const allowedNames = ['zooma_test', 'zooma_vitest_test', 'zooma_playwright_test'];
  if (!allowedNames.includes(db_name)) {
    throw new Error(`Safety Check Failed: Database name "${db_name}" is not an allowed test database`);
  }

  // 4. Verify the Dedicated Marker Exists
  try {
    const markers = await prisma.testDatabaseMarker.findMany({
      where: { key: 'ZOOMA_TEST_DATABASE_MARKER' }
    });
    if (markers.length === 0 || markers[0].value !== 'ZOOMA_DESTRUCTIVE_TEST_DATABASE_V1' || markers[0].env !== 'test') {
      throw new Error('Safety Check Failed: Test database marker is missing or invalid. Seed the database with the marker first.');
    }
  } catch (err: any) {
    if (err.message && err.message.includes('does not exist')) {
      throw new Error('Safety Check Failed: TestDatabaseMarker table does not exist.');
    }
    throw err;
  }

  // 5. Acquire Advisory Lease Lock
  const now = new Date();
  
  // Clean up expired leases
  await prisma.testSuiteLease.deleteMany({
    where: { expiresAt: { lt: now } }
  });

  // Try to acquire the lease atomically
  const expiresAt = new Date(now.getTime() + 1000 * 60 * 10); // 10 minutes lease
  
  try {
    const existingLease = await prisma.testSuiteLease.findUnique({
      where: { suiteName }
    });

    if (existingLease) {
      if (existingLease.runId === runId) {
         // Renew our own lease
         await prisma.testSuiteLease.update({
           where: { suiteName },
           data: { expiresAt }
         });
         return;
      }
      throw new Error(`Safety Check Failed: Database lock is owned by another run (${existingLease.runId}) for suite ${suiteName}`);
    }

    // Check if ANY suite has a lease right now (we want exclusive database access)
    const anyLease = await prisma.testSuiteLease.findFirst();
    if (anyLease && anyLease.suiteName !== suiteName) {
       throw new Error(`Safety Check Failed: Database lock is currently owned by suite ${anyLease.suiteName}`);
    }

    await prisma.testSuiteLease.create({
      data: {
        suiteName,
        runId,
        expiresAt,
        ownerToken: runId // Simplification for test environments
      }
    });
  } catch (err: any) {
    if (err.code === 'P2002') {
       throw new Error(`Safety Check Failed: Concurrent acquisition failed, database lock is owned by another run.`);
    }
    throw err;
  }
}

export async function releaseTestDatabaseLock(prisma: PrismaClient, suiteName: string, runId: string) {
  await prisma.testSuiteLease.deleteMany({
    where: {
      suiteName,
      runId
    }
  });
}
