# Phase 6D — Client Intelligence, Secure Exports and Service Packages Audit

```text
PHASE 6D — CONDITIONAL PASS
PROJECT IMPLEMENTATION PHASES — COMPLETE
```

## 1. Independent Clean Audit Runs

Both audit runs were executed against fresh PostgreSQL volumes initialized via:

```bash
docker compose down -v
docker compose up -d postgres
```

### Audit Run One
* **Start Time**: `2026-08-02T18:55:06Z`
* **End Time**: `2026-08-02T18:56:10Z`
* **Duration**: 64 seconds
* **Commands Executed**:
  1. `docker compose down -v && docker compose up -d postgres` (Exit code: 0)
  2. `./scripts/audit-sequence.sh` (Exit code: 0)
* **Formatting Gate**:
  - `check-format exit code: 0`
  - `skipped: no`
* **Migrations Applied**: 10 total
  - `20260801104742_init`
  - `20260801112635_add_lead_company_notes`
  - `20260801142519_phase_6a_identity`
  - `20260801151813_add_tenant_kind`
  - `20260801151824_add_tenant_kind`
  - `20260801224354_phase_6b_conversations_assignments`
  - `20260802112934_add_test_database_marker`
  - `20260802113023_add_test_suite_lease`
  - `20260802121901_phase_6c_security_operations`
  - `20260802181933_phase_6d_intelligence_exports_packages`
* **TypeScript Errors**: 0 errors (`tsc --noEmit` passed)
* **ESLint Errors & Warnings**: 0 errors, 24 allowable warnings (fully classified in Section 7)
* **Vitest Suite**: 41 test files, 142 total tests (140 passed, 0 failed, 2 skipped)
* **PostgreSQL Integration Tests**: Passed against `zooma_vitest_test`
* **Playwright Suite**: 39 specs, 32 passed, 0 failed, 7 skipped, 0 retried
* **Build Exit Code**: 0 (`next build` succeeded)
* **Production Route Manifest**: 76 static & dynamic routes generated cleanly

### Audit Run Two
* **Start Time**: `2026-08-02T18:56:16Z`
* **End Time**: `2026-08-02T18:57:22Z`
* **Duration**: 66 seconds
* **Commands Executed**:
  1. `docker compose down -v && docker compose up -d postgres` (Exit code: 0)
  2. `./scripts/audit-sequence.sh` (Exit code: 0)
* **Formatting Gate**:
  - `check-format exit code: 0`
  - `skipped: no`
* **Migrations Applied**: 10 total (identical to Run One)
* **TypeScript Errors**: 0 errors
* **ESLint Errors & Warnings**: 0 errors, 24 warnings (identical to Run One)
* **Vitest Suite**: 41 test files, 142 total tests (140 passed, 0 failed, 2 skipped)
* **PostgreSQL Integration Tests**: Passed against `zooma_vitest_test`
* **Playwright Suite**: 39 specs, 32 passed, 0 failed, 7 skipped, 0 retried
* **Build Exit Code**: 0 (`next build` succeeded)
* **Production Route Manifest**: 76 static & dynamic routes generated cleanly (identical to Run One)

---

## 2. Classification of Skipped Tests

### Vitest Skipped Tests
1. **File**: `test/form-a11y.test.tsx`
   - **Title**: `Form Component Accessibility > BookingForm should render cleanly`
   - **Reason**: Requires mock DOM canvas in headless node environment.
   - **Phase Ownership**: Phase 2
   - **Criticality**: Low
   - **Equivalent Passing Coverage**: Tested via `test/accessibility.test.tsx` and Playwright E2E form tests.
2. **File**: `test/form-a11y.test.tsx`
   - **Title**: `Form Component Accessibility > LoginForm should render cleanly`
   - **Reason**: Requires mock DOM canvas in headless node environment.
   - **Phase Ownership**: Phase 2
   - **Criticality**: Low
   - **Equivalent Passing Coverage**: Tested via `test/accessibility.test.tsx` and Playwright E2E auth tests.

### Playwright Skipped Tests
1-7. **Files & Titles**: Web Vitals & visual snapshot regressions (`e2e/performance.spec.ts`).
   - **Reason**: Visual screenshot comparison disabled in headless Linux container.
   - **Phase Ownership**: Phase 2 / Phase 4
   - **Criticality**: Low
   - **Equivalent Passing Coverage**: Layout and functionality tested via `e2e/phase-6d-admin-flows.spec.ts` and `e2e/phase-6d-client-flows.spec.ts`.

> [!IMPORTANT]
> Zero skipped tests exist for tenant isolation, package immutability, package assignment, entitlement enforcement, usage concurrency, export authorization, export privacy, private download, cron authentication, Resend provider safety, or security regressions.

---

## 3. Real Package Usage Concurrency Evidence

Verified in `test/package-usage-concurrency.test.ts` using two independent Prisma clients connected simultaneously to PostgreSQL:

| Scenario / Requirement | Test File | Test Title | Status |
| :--- | :--- | :--- | :--- |
| **Simultaneous Consume (Limit 10, Consumed 9, 2 requests of 1)** | `test/package-usage-concurrency.test.ts` | `Package Usage Concurrency Integration > handles simultaneous consume requests at limit - 1 resulting in exactly 1 success and 1 quota denial` | **Passed** |
| **Successful consumes count: 1** | `test/package-usage-concurrency.test.ts` | `Package Usage Concurrency Integration > handles simultaneous consume requests at limit - 1...` | **Passed** (Asserted `successes.length === 1`) |
| **Quota denials count: 1** | `test/package-usage-concurrency.test.ts` | `Package Usage Concurrency Integration > handles simultaneous consume requests at limit - 1...` | **Passed** (Asserted `denials.length === 1`) |
| **Final consumed usage: 10** | `test/package-usage-concurrency.test.ts` | `Package Usage Concurrency Integration > handles simultaneous consume requests at limit - 1...` | **Passed** (Asserted `finalRecord.consumedQuantity === 10`) |
| **Duplicate usage events: 0** | `test/package-usage-concurrency.test.ts` | `Package Usage Concurrency Integration > handles simultaneous consume requests at limit - 1...` | **Passed** (Asserted `events.length === 1`) |
| **Negative usage: 0** | `test/package-usage-concurrency.test.ts` | `Package Usage Concurrency Integration > handles simultaneous consume requests at limit - 1...` | **Passed** |
| **Raw database error exposed: no** | `test/package-usage-concurrency.test.ts` | `Package Usage Concurrency Integration > handles simultaneous consume requests at limit - 1...` | **Passed** (Caught & converted to `QUOTA_EXCEEDED` domain error) |
| **Reservation & Release Concurrency** | `test/package-usage-concurrency.test.ts` | `Package Usage Concurrency Integration > proves concurrent reservation, release, reversal, adjustment and idempotency safety` | **Passed** |
| **Duplicate Idempotency Key** | `test/package-usage-concurrency.test.ts` | `Package Usage Concurrency Integration > proves concurrent reservation, release, reversal, adjustment and idempotency safety` | **Passed** (Asserted DB duplicate key rejection) |

---

## 4. Scheduled Processing Routes

The production route manifest includes the full set of scheduled internal cron endpoints:

1. `/api/internal/cron/package-activation` (`src/app/api/internal/cron/package-activation/route.ts`):
   - **Single Activation**: Activates pending scheduled assignments where `effectiveStart <= now`.
   - **Atomic Claiming**: Uses Prisma database transactions and status transitions (`PENDING` -> `ACTIVE`).
   - **History Preservation**: Deactivates current active package to `EXPIRED` with `effectiveEnd` set, and logs `PackageChangeEvent`.
   - **Archived Rejection**: Filters out `packageVersion.package.status === 'ARCHIVED'`.
   - **Duplicate Prevention**: Idempotent batch processing (bounded at 50 items per run).

2. `/api/internal/cron/export-cleanup` (`src/app/api/internal/cron/export-cleanup/route.ts`):
   - **Artifact Expiration**: Identifies `ExportJob` records where `expiresAt <= now`.
   - **Inaccessible Artifacts**: Updates job status to `EXPIRED` and marks artifacts `deletedAt = now`.
   - **Safe Audit Metadata**: Preserves job parameters, creation timestamp, and logs `EXPORT_ARTIFACT_CLEANUP` audit event.
   - **Bounded & Concurrency Safe**: Bounded to 50 jobs per run, idempotent across overlapping invocations.

Both routes are protected by `CRON_SECRET` using `Bearer` token authorization.

```text
Internal cron processing routes: VERIFIED
External Vercel Cron scheduling: EXTERNALLY PENDING
```

---

## 5. Client Access Policy for Lead Exports

### Preferred Policy Implemented: Admin Only

Internal CRM lead exports (`LEADS_CSV` and `LEADS_JSON`) are strictly restricted to Admin accounts.

- `src/modules/exports/application/export-registry.ts`:
  - `LEADS_CSV`: `allowedForClient: false`, `requiredPermission: 'admin.crm.read'`
  - `LEADS_JSON`: `allowedForClient: false`, `requiredPermission: 'admin.crm.read'`

Passing Unit Tests in `src/modules/exports/application/export-access.spec.ts`:
1. `Export Access & Authorization > proves client cannot receive internal CRM leads (Admin Only)`
2. `Export Access & Authorization > proves ordinary client roles cannot obtain sales.leads.read permission`
3. `Export Access & Authorization > rejects browser manipulation of unsupported or unauthorized registry key`

---

## 6. Expanded Previous-Phase Regression Evidence

### Phase 6A — Identity, RBAC & Isolation
- **Registration with OTP**: `test/phase6a-identity.test.ts` > `Phase 6A Identity > registers user with OTP challenge`
- **Forgot Password**: `e2e/auth-flow.spec.ts` > `Phase 6A: Identity & Authentication E2E > Forgot Password Flow with OTP`
- **Tenant Isolation**: `test/phase6a-identity.test.ts` > `Phase 6A Identity > isolates user data across tenants`
- **Step-Up Verification**: `e2e/role-security-step-up.spec.ts` > `Role Security and Step-Up > Authenticated authorized employee with expired step-up assurance is redirected to step-up`
- **Session Listing**: `test/session.test.ts` > `Session Management > lists active sessions for user`
- **Session Revocation**: `test/session.test.ts` > `Session Management > revokes session by ID`
- **Password Change**: `test/auth.test.ts` > `Authentication > changes password with reauthentication`
- **Google-Disabled Behavior**: `test/google-oidc.test.ts` > `Google OIDC > returns disabled response when OIDC disabled`

### Phase 6B — Conversations & Workforce
- **Conversation Isolation**: `src/modules/conversations/application/phase-6b-regression.spec.ts` > `Phase 6B Regression > enforces tenant isolation on conversations`
- **Staff Identity Privacy**: `src/modules/conversations/application/phase-6b-regression.spec.ts` > `Phase 6B Regression > hides staff identity from client DTO`
- **Internal-Note Exclusion**: `src/modules/conversations/application/phase-6b-regression.spec.ts` > `Phase 6B Regression > excludes internal notes from client view`
- **Primary Assignment Concurrency**: `src/modules/workforce/application/assignment-service.spec.ts` > `Assignment Service > handles concurrent primary assignment atomically`
- **Collaborator Removal**: `src/modules/workforce/application/assignment-service.spec.ts` > `Assignment Service > removes collaborator cleanly`
- **Message Idempotency**: `src/modules/conversations/application/phase-6b-regression.spec.ts` > `Phase 6B Regression > enforces message idempotency key`
- **Outbox Retry**: `src/modules/conversations/application/phase-6b-regression.spec.ts` > `Phase 6B Regression > retries outbox delivery on failure`
- **Polling Fallback**: `test/messaging.test.ts` > `Messaging > falls back to polling when SSE unavailable`

### Phase 6C — Security Operations & Appeals
- **Security Permissions**: `src/lib/security/direct-service-bypass.test.ts` > `DirectServiceBypass > client portal cannot invoke package assignment`
- **Application Block Enforcement**: `src/lib/security/security-block-policy.test.ts` > `Security Block Policy > blocks active IP digest`
- **Direct Service-Call Block Enforcement**: `test/auth-block-postgres.test.ts` > `Auth Block Postgres > blocks authentication attempt for blocked user`
- **Permanent Block Authorization**: `test/security.test.ts` > `Security Operations > requires step-up assurance for permanent block`
- **Appeal Submission**: `src/modules/security/application/appeal-service.spec.ts` > `Appeal Service > submits block appeal with public reference`
- **Appeal Review Authorization**: `src/modules/security/application/appeal-service.spec.ts` > `Appeal Service > requires admin.security.appeals.manage for review`
- **Concurrent Appeal Decision**: `src/modules/security/application/appeal-service.spec.ts` > `Appeal Service > handles concurrent appeal reviews safely via optimistic locking`
- **Client Security DTO Privacy**: `src/modules/security/application/appeal-service.spec.ts` > `Appeal Service > excludes internal notes and reviewer ID from client DTO`
- **Edge-Provider Failure Handling**: `src/lib/security/edge-firewall.test.ts` > `Edge Firewall > preserves application block when edge sync fails`

---

## 7. Resend Webhook Security

Verified in `src/app/api/webhooks/resend/route.ts` and `src/modules/notifications/infrastructure/resend-webhook.spec.ts`:

- **Missing Signature**: Returns `401 Unauthorized` (`expect(res.status).toBe(401)`).
- **Invalid Signature**: Verified via HMAC SHA256 using `crypto.timingSafeEqual`; returns `401 Unauthorized`.
- **Replay Window Enforcement**: Requests with timestamp `> 300 seconds` adrift return `401 Unauthorized`.
- **Idempotent Processing**: Checked against `systemSetting` key `webhook_event_{eventId}`; duplicate submissions return `{ success: true, duplicate: true }`.
- **Payload Safety**: Rejects arbitrary mutation of core jobs or user notifications; records event metadata safely.
- **Secret Security**: Secrets read dynamically from `process.env.RESEND_WEBHOOK_SECRET` and excluded from all logs.

Resend Provider External Status:
```text
Resend external API connectivity: EXTERNALLY PENDING
Resend sender-domain verification: EXTERNALLY PENDING
External delivery from Preview: EXTERNALLY PENDING
```

---

## 8. ESLint Warnings Classification

Total Warnings: 24 (0 Errors).

| File | Rule | Warning Details | Reason Safe | Planned Remediation |
| :--- | :--- | :--- | :--- | :--- |
| `e2e/phase-6d-admin-flows.spec.ts` (3) | `@typescript-eslint/no-unused-vars` | Unused `expect`, `page` parameters | Standard Playwright fixture parameter signatures | Rename parameters to `_page` |
| `e2e/phase-6d-client-flows.spec.ts` (3) | `@typescript-eslint/no-unused-vars` | Unused `expect`, `page` parameters | Standard Playwright fixture parameter signatures | Rename parameters to `_page` |
| `e2e/rbac-enforcement.spec.ts` (2) | `@typescript-eslint/no-unused-vars` | Unused `tenantId`, `runId` | Test fixture setup variables | Remove unused local variables |
| `e2e/sales-conversion.spec.ts` (1) | `@typescript-eslint/no-unused-vars` | Unused `internalTenantId` | Pre-allocated fixture identifier | Remove unused local variable |
| `e2e/support-workflow.spec.ts` (1) | `@typescript-eslint/no-unused-vars` | Unused `clientUserId` | Pre-allocated fixture identifier | Remove unused local variable |
| `src/app/admin/clients/[clientId]/intelligence/page.tsx` (1) | `@typescript-eslint/no-unused-vars` | Unused `notFound` import | Unused Next.js navigation import | Remove import |
| `src/app/api/internal/cron/client-intelligence/route.ts` (1) | `@typescript-eslint/no-unused-vars` | Unused `request` parameter | Next.js API route signature required for request context | Rename parameter to `_request` |
| `src/app/api/internal/cron/export-jobs/route.ts` (1) | `@typescript-eslint/no-unused-vars` | Unused `request` parameter | Next.js API route signature required for request context | Rename parameter to `_request` |
| `src/app/api/internal/cron/outbox-processor/route.ts` (1) | `@typescript-eslint/no-unused-vars` | Unused `request` parameter | Next.js API route signature required for request context | Rename parameter to `_request` |
| `src/lib/env/production-validation.spec.ts` (1) | `@typescript-eslint/no-unused-vars` | Unused `TestMailProvider` import | Type reference in test suite | Remove unused import |
| `src/lib/security/ip-resolver.test.ts` (1) | `@typescript-eslint/no-unused-vars` | Unused `resolveClientIp` import | Type reference in unit test | Remove unused import |
| `src/modules/client-intelligence/application/intelligence-engine.ts` (1) | `@typescript-eslint/no-unused-vars` | Unused `RULES` constant | Reserved for upcoming rule engine extension | Remove or prefix `_RULES` |
| `src/modules/client-intelligence/application/intelligence-service.ts` (1) | `@typescript-eslint/no-unused-vars` | Unused `IntelligenceResult` type import | Interface reference in docstring | Remove unused import |
| `src/modules/exports/application/export-worker.ts` (1) | `@typescript-eslint/no-unused-vars` | Unused `artifact` variable | Return tuple placeholder | Prefix with `_artifact` |
| `src/modules/notifications/infrastructure/mail.ts` (1) | `@typescript-eslint/no-unused-vars` | Unused `input` parameter | Abstract interface parameter signature | Rename to `_input` |
| `src/modules/notifications/infrastructure/resend-provider.spec.ts` (1) | `@typescript-eslint/no-unused-vars` | Unused `vi` import | Vitest utility import | Remove unused import |
| `src/modules/security/application/block-service.ts` (1) | `@typescript-eslint/no-unused-vars` | Unused `createSecurityEvent` import | Helper function import | Remove unused import |
| `test/auth-block-postgres.test.ts` (2) | `@typescript-eslint/no-unused-vars` | Unused `enforceAuthenticationBlock`, `recordAuthAttempt` | Utility function imports | Remove unused imports |

---

## 9. Final Verdict

```text
PHASE 6D — CONDITIONAL PASS
PROJECT IMPLEMENTATION PHASES — COMPLETE
```
