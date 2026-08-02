-- Admin Portal Testing Strategy

# Admin Portal Testing Strategy

## Test Categories

### 1. Unit / Integration (Jest + pg-mem or real Postgres)

These require a real PostgreSQL database and are the most critical for security correctness.

#### Admin Context Tests
- Staff with `INTERNAL` tenant membership and correct permission → granted
- Staff with `CLIENT` tenant membership (same role name) → rejected  
- No `ZOOMA_INTERNAL_TENANT_ID` env var → throws configuration error
- `ZOOMA_INTERNAL_TENANT_ID` points to `CLIENT` tenant → throws security error
- Inactive membership → redirected to forbidden
- Expired session → redirected to login
- Valid session, wrong permission → redirected to forbidden

#### Cross-Tenant Tests
- Admin service verifies `project.tenantId === targetTenantId`
- Mismatched tenantId returns null (not found)
- Audit event is recorded for each cross-tenant mutation

### 2. E2E / Playwright

#### Access Control (Structural)
```
e2e/admin-isolation.spec.ts
```
- Unauthenticated → redirected to login for all admin routes
- Admin routes do not cache publicly

#### Authenticated Flows (Require seeded test database)
These are scoped to Phase 3B2 after database seeding integration is completed:
- `SUPER_ADMIN` user can access `/admin/audit`
- `OPERATIONS_MANAGER` user cannot access `/admin/audit`
- `OPERATIONS_MANAGER` user can access `/admin/projects`
- `DEVELOPER_SUPPORT` user can access `/admin/support`
- `DEVELOPER_SUPPORT` user cannot access `/admin/invoices`
- Client owner user cannot access any `/admin` route

### 3. Build Verification
```bash
npm run build
```
Zero TypeScript errors required.

### 4. Lint
```bash
npm run lint
```
Zero ESLint errors required.

## Running Tests

```bash
# Type checking
npx tsc --noEmit

# Linting
npm run lint

# E2E (requires running server)
npm run build && npx playwright test

# Specific test file
npx playwright test e2e/admin-isolation.spec.ts
```

## Test Database Requirements

For full admin authorization tests:
1. Seed with `npx tsx prisma/seed.ts`
2. Note the printed `ZOOMA_INTERNAL_TENANT_ID`
3. Set it in `.env.test`
4. Authenticate as admin user to get a session cookie

## Known Gaps (Phase 3B2)

- No jest-based unit tests for `requireAdminContext()` yet (requires test DB setup)
- Authenticated Playwright flows require session management in test setup
- Permission removal invalidation test requires session management utilities
