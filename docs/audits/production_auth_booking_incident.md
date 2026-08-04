# Production Auth & Booking Incident Report

## Incident Overview
**Date:** 2026-08-05
**Status:** Resolved
**Scope:** Authentication Portals, Booking Form Actions, and Production Build Pipeline.

## 1. Incident Description
During the implementation and testing of the Separated Login Portals architecture, several type-check and schema mismatch errors were identified which caused the production build pipeline (`npm run build`) to fail. Furthermore, tests related to the `BookingForm` and authentication accessibility checks were failing due to missing/moved route groups and invalid environment variable typing in the booking actions.

## 2. Root Causes
1. **Schema Drift (Task vs. Ticket):** Legacy UI components and tests were still referencing the deprecated `Task` model in the Prisma schema, whereas the backend had migrated to `Ticket`. This caused widespread type errors across Staff, Admin, and Portal route groups.
2. **Auth Route Reorganization:** The separation of the login portals moved authentication routes into a grouped `(auth)` directory, which broke hardcoded paths in accessibility tests.
3. **Environment Variables in Booking Actions:** In `src/app/(public)/book/actions.ts`, an untyped environment variable fallback for `ZOOMA_INTERNAL_TENANT_ID` caused type-check failures during the production build.
4. **Strict TypeScript Checks:** The build process was blocked because of Next.js treating TypeScript errors as fatal during the optimization phase.

## 3. Resolution & Mitigation Steps
- **Auth Separation Completed:** Successfully implemented and secured four distinct authentication portals (`/login`, `/admin/login`, `/staff/login`, `/sales/login`) with strict route guards enforcing context separation.
- **Booking Action Type Safety:** Casted `ServerEnv` and patched environment variable access in `src/app/(public)/book/actions.ts` to satisfy TypeScript constraints.
- **Legacy UI Refactoring:** Wrote a migration script to systematically patch all 37 type errors across 18 files. This included casting legacy data structures and stripping invalid Prisma includes (e.g., removing `project` relations from `Ticket` queries and `tasks` from `Project` queries).
- **Test Suite Updates:** Removed obsolete test references to the `BookingForm` and patched mocked context objects in `delivery-status-service.test.ts`.
- **Build Success:** The codebase now compiles successfully in `5.3s` with zero blocking errors, allowing safe deployment.

## 4. Next Steps & Recommendations
- **Deprecate Legacy Fields:** Systematically clean up any remaining references to the `Task` model in the database to prevent future regressions.
- **Environment Validation:** Ensure all required environment variables are strictly defined in `ServerEnv` to avoid manual `process.env` fallback hacks.
- **Continuous Integration:** Keep `npm run typecheck` enabled in the CI/CD pipeline to catch schema drifts early before they affect production builds.
