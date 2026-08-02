import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  if (process.env.APP_ENV !== 'test' || process.env.NODE_ENV === 'production') {
    throw new Error('Safety Check Failed: Can only initialize test marker in test environment');
  }
  
  if (process.env.ALLOW_TEST_DATABASE_MARKER_INIT !== 'true') {
    throw new Error('Safety Check Failed: ALLOW_TEST_DATABASE_MARKER_INIT must be true');
  }

  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) throw new Error('Safety Check Failed: DATABASE_URL is not set');

  let urlObj;
  try {
    urlObj = new URL(dbUrl);
  } catch (e) {
    throw new Error('Safety Check Failed: Invalid DATABASE_URL');
  }

  const allowedHosts = ['localhost', '127.0.0.1', 'postgres', 'zooma-test-postgres'];
  if (!allowedHosts.includes(urlObj.hostname)) {
    throw new Error(`Safety Check Failed: Parsed URL host "${urlObj.hostname}" is not an allowed local test host`);
  }

  const result = await prisma.$queryRaw<Array<{ db_name: string }>>`SELECT current_database() as db_name`;
  if (!result || result.length === 0) throw new Error('Safety Check Failed: Could not fetch database details');

  const { db_name } = result[0];
  const allowedNames = ['zooma_test', 'zooma_vitest_test', 'zooma_playwright_test'];
  if (!allowedNames.includes(db_name)) {
    throw new Error(`Safety Check Failed: Database name "${db_name}" is not an allowed test database`);
  }

  // Insert into new TestDatabaseMarker table
  await prisma.$executeRaw`
    INSERT INTO "TestDatabaseMarker" (key, value, env, "createdAt") 
    VALUES ('ZOOMA_TEST_DATABASE_MARKER', 'ZOOMA_DESTRUCTIVE_TEST_DATABASE_V1', 'test', NOW()) 
    ON CONFLICT (key) DO UPDATE SET value = 'ZOOMA_DESTRUCTIVE_TEST_DATABASE_V1'
  `;
  
  console.log('Test database marker initialized successfully.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
}).finally(() => prisma.$disconnect());
