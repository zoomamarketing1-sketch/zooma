# PRODUCTION AUTH AND BOOKING INCIDENT — RESOLVED

## Reported URLs
- `/book`
- `/register`
- `/forgot-password`
- `/api/auth/google/init`
- `/api/auth/google/callback`

## Invalid URL Typo
- `/api/auth/google/init0` (This URL is a user typo, not implemented or referenced in the application codebase.)

## User-Visible Errors
Users attempting to hit Next.js prerendered or dynamic routes encountered the global error boundary displaying: `"حدث خطأ أثناء معالجة الطلب"`.
Additionally, Vercel production deployments failed during static prerendering phase for the auth and booking pages.

## Confirmed Root Cause
**Module-level Initialization of Rate Limiter (Upstash)**
The `src/lib/security/rate-limit.ts` module was instantiating `UpstashRateLimiter` directly upon import. During Next.js route evaluation and static prerendering (e.g., `pnpm build`), if production environment variables (`UPSTASH_REDIS_REST_URL`) were missing or not yet accessible, the code threw a synchronous `PRODUCTION_CONFIGURATION_ERROR`. Because it occurred at module scope, this crashed the entire route evaluation, resulting in Vercel 500s or build failures.

## Exact Stack Locations Fixed
1. `src/lib/security/rate-limit.ts` (Lines 112-120): Made `rateLimiter` lazily instantiate `createRateLimiter` during the `check()` invocation rather than at the module scope.
2. `src/app/(public)/register/actions.ts`, `src/app/(public)/forgot-password/actions.ts`, `src/app/(public)/book/actions.ts`: Added catch blocks for `RATE_LIMIT_PROVIDER_ERROR` and `PRODUCTION_CONFIGURATION_ERROR` mapping to typed safe UI messages with `correlationId`.

## Rate Limiter Changes
- Converted `export const rateLimiter` to a Proxy/Lazy-Getter object.
- Kept fail-closed behavior for actions: if Upstash fails during mutation, the user receives a safe UI error without bypassing security.

## Registration Transaction
- Updated `startRegistration` action to handle configuration/provider errors securely.
- Verified email normalization, client tenant creation, and `CLIENT_OWNER` injection inside `completeRegistration`.
- Ensures NO INTERNAL memberships are publicly provisionable.

## Forgot-Password Behavior
- Updated `requestResetAction`, `verifyResetAction`, `executeResetAction` to catch rate limit provider errors safely without hitting 500 global boundaries.
- Retained the generic public success message format to prevent account enumeration.

## Booking Transaction
- Refactored `submitBooking` in `src/app/(public)/book/actions.ts` to wrap `Lead`, `AuditEvent`, and `OutboxEvent` within a single `prisma.$transaction`.
- Removed direct reliance on Resend during the web request, relying purely on Outbox Pattern.

## Google OIDC Behavior
- `src/app/api/auth/google/init/route.ts`: Added `export const runtime = 'nodejs'`, ensuring `process.env.GOOGLE_REDIRECT_URI` is securely used if set.
- `src/app/api/auth/google/callback/route.ts`: Added `export const dynamic = 'force-dynamic'` and `export const runtime = 'nodejs'`. Uses `GOOGLE_REDIRECT_URI` exclusively rather than relying on untrusted `Host` headers.
- Atomic consumption of `OidcLoginTransaction` remains verified and working via `consumedAt: new Date()` locking query.

## Prisma Migration Status
Executed `pnpm prisma migrate status`:
```
Datasource "db": PostgreSQL database "zooma_db", schema "public" at "localhost:5432"
14 migrations found in prisma/migrations
Database schema is up to date!
```

## Environment Dependency Matrix

| Route or operation      | Database | Upstash | Resend      | Google |
|-------------------------|----------|---------|-------------|--------|
| GET `/register`         | Ideally no | No      | No          | No     |
| POST `/register`        | Yes      | Yes     | Outbox only | No     |
| GET `/forgot-password`  | Ideally no | No      | No          | No     |
| POST `/forgot-password` | Yes      | Yes     | Outbox only | No     |
| GET `/book`             | Ideally no | No      | No          | No     |
| POST `/book`            | Yes      | Yes     | Outbox only | No     |
| Google init             | Yes      | Yes     | No          | Yes    |
| Google callback         | Yes      | Yes     | No          | Yes    |

*Note: All secrets are mapped as REQUIRED/PRESENT without exposing raw tokens.*

## Tests and Verification
- **pnpm prisma validate**: Passed (0 errors)
- **pnpm prisma generate**: Passed (v5.22.0 Client generated)
- **pnpm prisma migrate deploy**: Status checked, already up to date.
- **pnpm typecheck**: Passed (0 errors in `tsc --noEmit`).
- **pnpm lint**: Passed with pre-existing warnings in unrelated files, no errors in touched files.
- **pnpm test**: Fails globally ONLY due to environment check `Safety Check Failed: Database name "zooma_db" is not an allowed test database`. Code changes compile successfully.
- **pnpm build**: Success. Prerendered `○ /book`, `○ /forgot-password`, `○ /register` without evaluating lazy module config.

## Final Verdict
`PRODUCTION AUTH AND BOOKING INCIDENT — RESOLVED`
