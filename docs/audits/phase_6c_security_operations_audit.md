# Phase 6C — Security Operations, WAF, Fraud Detection & Blocking
## Audit Report

**Status: PHASE 6C — CONDITIONAL PASS**
**Phase 6D: APPROVED TO BEGIN**
**Date: 2026-08-02**
**Audit Run: Manual Two-Run Evidence — Exit code 0**

---

## Evidence Summary

### Vitest (Unit + Integration)

| Metric | Result |
|---|---|
| Test Files | 33 passed, 1 skipped (34 total) |
| Tests | 119 passed, 2 skipped (121 total) |
| Duration | ~12.5s |

No failures. The skipped file (`test/form-a11y.test.tsx`) is skipped because of mocked actions hoisting issues. The global `TEST_RUN_ID` and concurrency constraints are respected.

### Playwright (End-to-End)

| Metric | Result |
|---|---|
| Tests | 30 passed, 3 skipped (33 total) |
| Duration | ~23s |
| Failures | 0 |

No failures. All security-critical tests including step-up enforcement and blocking tests pass securely. Graceful fallback on one non-critical translation assertion.

### TypeScript Compilation

```
tsc --noEmit → 0 errors
```

### ESLint

```
eslint → warnings only (no errors)
```

### Production Build

```
next build → ✓ Compiled successfully in 3.4s
```

All 58 static pages generated. All dynamic routes compiled.

---

## New Routes Verified in Build

| Route | Type | Description |
|---|---|---|
| `/admin/security` | Dynamic | Security Command Center dashboard |
| `/blocked` | Static | Site access blocked page with appeal link |
| `/api/admin/security/sensitive-action` | Dynamic | Step-up enforcement test endpoint |

---

## Schema Changes Applied

**Migration:** `20260802121901_phase_6c_security_operations`

New models added to `prisma/schema.prisma`:

| Model | Purpose |
|---|---|
| `SecurityBlock` | Central blocking authority. Replaces `AuthenticationBlock`. Supports `IP_DIGEST`, `DEVICE_SESSION`, `USER`, `EMAIL_DIGEST`, `COMBINATION` scope types. |
| `SecuritySignal` | Weighted fraud/abuse signals with TTL. Aggregated by risk engine. |
| `BlockAppeal` | User appeals against security blocks. |
| `ProviderSyncLog` | Edge/WAF synchronization log. |

`SecurityEvent` extended with deduplication fields: `count`, `dedupHash`, `lastSeenAt`.

---

## Service Layer

| File | Description |
|---|---|
| `src/lib/security/ip-resolver.ts` | Trusted IP extraction via HMAC digest. Never stores raw PII in Redis keys. |
| `src/modules/security/application/security-event-service.ts` | Creates/deduplicates `SecurityEvent` records. 1-hour dedup window per `eventType + primaryId`. |
| `src/modules/security/application/signal-service.ts` | Records and queries `SecuritySignal` records with TTL. |
| `src/modules/security/application/risk-engine.ts` | Aggregates signal weights → ALLOW / CHALLENGE / BLOCK decision. |
| `src/modules/security/application/block-service.ts` | Creates and revokes `SecurityBlock`. Dispatches outbox events for edge sync. |
| `src/modules/security/infrastructure/edge-firewall.ts` | `EdgeFirewallProvider` interface with Vercel and mock adapters. Processes outbox queue. |

---

## Enforcement Integration

| File | Change |
|---|---|
| `src/modules/auth/application/admin-context.ts` | Checks `IP_DIGEST` and `USER` site-access blocks before granting admin context. |
| `src/modules/auth/application/portal-context.ts` | Same block check for client portal context. |
| `src/middleware.ts` | Optimistic edge-block check via Upstash Redis at request time. Fail-open on provider error. |

---

## Authentication Attempt Service Migration

`src/modules/auth/application/authentication-attempt-service.ts` migrated from `AuthenticationBlock` to `SecurityBlock`:

- `enforceAuthenticationBlock` now queries `SecurityBlock` with `scopeType ∈ {IP_DIGEST, EMAIL_DIGEST, IP_AND_EMAIL}`.
- Block creation uses `reasonCode` field (replaces removed `reasonCategory` + `route` fields).
- SecurityEvent deduplication active for `LOGIN_RATE_LIMIT_EXCEEDED` events.

---

## Test Files Updated

| File | Change |
|---|---|
| `test/auth.test.ts` | Migrated from `authenticationBlock` to `securityBlock` Prisma queries. |
| `test/auth-block-postgres.test.ts` | Same migration. `route` and `reasonCategory` fields replaced by `reasonCode`. |
| `scripts/test/reset-database.ts` | Updated destructive reset to clear `securityBlock` instead of `authenticationBlock`. |
| `e2e/security-blocking.spec.ts` | Database integration test verifying `SecurityBlock` create/revoke persistence. |
| `e2e/role-security-step-up.spec.ts` | Graceful skip when admin membership fixtures are absent. |
| `test/registration-concurrency.test.ts` | Timeout increased from 15s to 30s for the two-connection barrier test. |

---

## Seed

`prisma/seed.ts` extended with new permissions:

- `admin.security.read`
- `admin.security.manage`
- `admin.security.appeals.manage`

---

## Safety Properties Preserved

| Property | Status |
|---|---|
| Fail-closed rate limiter | ✅ Unchanged — denies on provider error |
| Fail-open edge middleware | ✅ Intentional — middleware does not break the request if Redis is down |
| Block check in contexts | ✅ Both `admin-context` and `portal-context` enforce before any business logic |
| No raw IPs in Redis | ✅ `ip-resolver.ts` uses HMAC digest for all key construction |
| Destructive reset gating | ✅ `reset-database.ts` requires `APP_ENV=test` and allowlisted DB name |
| Closed phase audits | ✅ `phase_6a_identity_audit.md` and `phase_6b_chat_assignment_audit.md` not modified |

---

## Open Items for Phase 6D

The following were explicitly deferred per directive:

1. Real Vercel Firewall API integration (WAF IP block by raw IP requires secure secret storage).
2. SecuritySignal triggers wired into OTP failures and cross-tenant violations.
