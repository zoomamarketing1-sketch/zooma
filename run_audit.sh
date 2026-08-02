#!/bin/bash
set -e

echo "=== AUDIT RUN 1 ==="
START_TIME_1=$(date)
export APP_ENV="test"

echo "Running Vitest..."
export TEST_RUN_ID="audit_run_vitest1"
export DATABASE_URL="postgresql://zooma:zooma_password@localhost:5432/zooma_vitest_test?schema=public"
pnpm vitest run > vitest_run1.log || true

echo "Running Playwright..."
export TEST_SUITE="playwright"
export TEST_RUN_ID="audit_run_pw1"
export DATABASE_URL="postgresql://zooma:zooma_password@localhost:5432/zooma_playwright_test?schema=public"
pnpm prisma db execute --stdin <<<'DELETE FROM "TestSuiteLease";' || true
pnpm tsx scripts/test/seed-e2e.ts > seed_run1.log || true
npx playwright test --workers=1 > playwright_run1.log || true
END_TIME_1=$(date)

echo "=== AUDIT RUN 2 ==="
START_TIME_2=$(date)
export APP_ENV="test"

echo "Running Vitest..."
export TEST_RUN_ID="audit_run_vitest2"
export DATABASE_URL="postgresql://zooma:zooma_password@localhost:5432/zooma_vitest_test?schema=public"
pnpm vitest run > vitest_run2.log || true

echo "Running Playwright..."
export TEST_SUITE="playwright"
export TEST_RUN_ID="audit_run_pw2"
export DATABASE_URL="postgresql://zooma:zooma_password@localhost:5432/zooma_playwright_test?schema=public"
pnpm prisma db execute --stdin <<<'DELETE FROM "TestSuiteLease";' || true
pnpm tsx scripts/test/seed-e2e.ts > seed_run2.log || true
npx playwright test --workers=1 > playwright_run2.log || true
END_TIME_2=$(date)

echo "Run 1 Start: $START_TIME_1"
echo "Run 1 End: $END_TIME_1"
echo "Run 2 Start: $START_TIME_2"
echo "Run 2 End: $END_TIME_2"

