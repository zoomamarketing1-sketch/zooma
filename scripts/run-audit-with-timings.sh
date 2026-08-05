#!/bin/bash
set -eo pipefail

log_stage() {
  local stage=$1
  echo "--- START: $stage ---"
  local start=$(date +%s)
  set +e
  "${@:2}"
  local exit_code=$?
  set -e
  local end=$(date +%s)
  local duration=$((end - start))
  echo "--- END: $stage (Duration: ${duration}s, Exit: $exit_code) ---"
  if [ $exit_code -ne 0 ]; then
    echo "STAGE FAILED!"
    exit $exit_code
  fi
}

log_stage "docker compose down -v" docker compose down -v
log_stage "docker compose up -d postgres" docker compose up -d postgres
sleep 3
if [ -f .env.test ]; then export $(grep -v '^#' .env.test | xargs); fi

log_stage "pnpm install --frozen-lockfile" pnpm install --frozen-lockfile
log_stage "pnpm prisma validate" pnpm prisma validate
log_stage "pnpm prisma generate" pnpm prisma generate

export DATABASE_URL="$VITEST_DATABASE_URL"
export DIRECT_URL="$VITEST_DATABASE_URL"
log_stage "migrate deploy vitest" pnpm prisma migrate deploy
log_stage "migrate status vitest" pnpm prisma migrate status
log_stage "init marker vitest" env APP_ENV=test ALLOW_TEST_DATABASE_MARKER_INIT=true pnpm tsx scripts/test/init-marker.ts

export DATABASE_URL="$PLAYWRIGHT_DATABASE_URL"
export DIRECT_URL="$PLAYWRIGHT_DATABASE_URL"
log_stage "migrate deploy playwright" pnpm prisma migrate deploy
log_stage "migrate status playwright" pnpm prisma migrate status
log_stage "init marker playwright" env APP_ENV=test ALLOW_TEST_DATABASE_MARKER_INIT=true pnpm tsx scripts/test/init-marker.ts

if jq -e '.scripts["check-format"]' package.json > /dev/null 2>&1; then
  log_stage "pnpm check-format" pnpm check-format
else
  echo "check-format skipped"
fi

log_stage "pnpm typecheck" pnpm typecheck
log_stage "pnpm lint" pnpm lint

RUN_ID=$(cat /proc/sys/kernel/random/uuid)
echo "Generated TEST_RUN_ID: $RUN_ID"
export TEST_RUN_ID="$RUN_ID"

export DATABASE_URL="$VITEST_DATABASE_URL"
export DIRECT_URL="$VITEST_DATABASE_URL"
log_stage "Vitest reset" env APP_ENV=test TEST_SUITE=vitest ALLOW_TEST_DATABASE_RESET=true pnpm tsx scripts/test/reset-database.ts
log_stage "Vitest seed" env APP_ENV=test pnpm prisma db seed
log_stage "Vitest" env APP_ENV=test TEST_SUITE=vitest pnpm vitest run

export DATABASE_URL="$PLAYWRIGHT_DATABASE_URL"
export DIRECT_URL="$PLAYWRIGHT_DATABASE_URL"
log_stage "Playwright reset" env APP_ENV=test TEST_SUITE=playwright ALLOW_TEST_DATABASE_RESET=true pnpm tsx scripts/test/reset-database.ts
log_stage "Playwright seed" env APP_ENV=test pnpm prisma db seed
log_stage "E2E seed" env APP_ENV=test TEST_SUITE=playwright pnpm tsx scripts/test/seed-e2e.ts

export ZOOMA_INTERNAL_TENANT_ID=$(DATABASE_URL=$PLAYWRIGHT_DATABASE_URL node -e "const { PrismaClient } = require('@prisma/client'); const prisma = new PrismaClient(); prisma.tenant.findFirst({ where: { kind: 'INTERNAL' } }).then(t => { console.log(t.id); process.exit(0); })")
log_stage "Playwright" env APP_ENV=test TEST_SUITE=playwright CI=1 ZOOMA_INTERNAL_TENANT_ID=$ZOOMA_INTERNAL_TENANT_ID pnpm exec playwright test

log_stage "pnpm build" pnpm build
echo "ALL STAGES COMPLETED SUCCESSFULLY"
