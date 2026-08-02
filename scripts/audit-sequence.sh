#!/bin/bash
set -euo pipefail

echo "--- DOCKER COMPOSE DOWN ---"
docker compose down -v

echo "--- DOCKER COMPOSE UP ---"
docker compose up -d postgres
sleep 3 # Wait for postgres to be ready

# Load env variables safely (basic source)
if [ -f .env.test ]; then
  export $(grep -v '^#' .env.test | xargs)
fi

echo "--- PNPM INSTALL ---"
pnpm install --frozen-lockfile

echo "--- PRISMA VALIDATE ---"
pnpm prisma validate

echo "--- PRISMA GENERATE ---"
pnpm prisma generate

# Vitest database
echo "--- VITEST DB SETUP ---"
export DATABASE_URL="$VITEST_DATABASE_URL"
pnpm prisma migrate deploy
pnpm prisma migrate status
APP_ENV=test ALLOW_TEST_DATABASE_MARKER_INIT=true pnpm tsx scripts/test/init-marker.ts

# Playwright database
echo "--- PLAYWRIGHT DB SETUP ---"
export DATABASE_URL="$PLAYWRIGHT_DATABASE_URL"
pnpm prisma migrate deploy
pnpm prisma migrate status
APP_ENV=test ALLOW_TEST_DATABASE_MARKER_INIT=true pnpm tsx scripts/test/init-marker.ts

echo "--- CHECK FORMAT ---"
pnpm check-format

echo "--- TYPECHECK ---"
pnpm typecheck

echo "--- LINT ---"
pnpm lint

# Generate unique RUN_ID
RUN_ID=$(cat /proc/sys/kernel/random/uuid)
echo "Generated TEST_RUN_ID: $RUN_ID"

echo "--- TEST: RESET DB (Vitest) ---"
export DATABASE_URL="$VITEST_DATABASE_URL"
APP_ENV=test TEST_SUITE=vitest TEST_RUN_ID="$RUN_ID" ALLOW_TEST_DATABASE_RESET=true pnpm tsx scripts/test/reset-database.ts

echo "--- TEST: SEED CANONICAL (Vitest) ---"
export DATABASE_URL="$VITEST_DATABASE_URL"
APP_ENV=test pnpm prisma db seed

echo "--- TEST: VITEST RUN ---"
export DATABASE_URL="$VITEST_DATABASE_URL"
APP_ENV=test TEST_SUITE=vitest TEST_RUN_ID="$RUN_ID" pnpm vitest run

echo "--- TEST: RESET DB (Playwright) ---"
export DATABASE_URL="$PLAYWRIGHT_DATABASE_URL"
APP_ENV=test TEST_SUITE=playwright TEST_RUN_ID="$RUN_ID" ALLOW_TEST_DATABASE_RESET=true pnpm tsx scripts/test/reset-database.ts

echo "--- TEST: SEED CANONICAL (Playwright) ---"
export DATABASE_URL="$PLAYWRIGHT_DATABASE_URL"
APP_ENV=test pnpm prisma db seed

echo "--- TEST: SEED E2E (Playwright) ---"
export DATABASE_URL="$PLAYWRIGHT_DATABASE_URL"
APP_ENV=test TEST_SUITE=playwright TEST_RUN_ID="$RUN_ID" pnpm tsx scripts/test/seed-e2e.ts

echo "--- TEST: PLAYWRIGHT ---"
export DATABASE_URL="$PLAYWRIGHT_DATABASE_URL"
APP_ENV=test TEST_SUITE=playwright TEST_RUN_ID="$RUN_ID" pnpm exec playwright test

echo "--- UNSET TEST VARS ---"
unset ALLOW_TEST_DATABASE_RESET
unset ALLOW_TEST_DATABASE_MARKER_INIT
unset TEST_SUITE
unset TEST_RUN_ID
unset DATABASE_URL

echo "--- BUILD ---"
pnpm build

echo "--- DONE ---"
