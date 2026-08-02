# Consolidated Risk Register

This document serves as the canonical tracking register for all risks identified across Phase 1 to Phase 4. It tracks security, operational, and integration risks that must be addressed or explicitly accepted.

| ID | Phase | Description | Severity | Affected Component | Mitigation | Verification | Status | Prod Blocker |
|---|---|---|---|---|---|---|---|---|
| RISK-01 | Phase 2 | Real Email Provider is disconnected. Tokens are currently only logged. | HIGH | `auth/infrastructure/mail.ts` | Implement Resend provider and proper webhook processing. | E2E Playwright tests & webhook signature verification. | OPEN | YES |
| RISK-02 | Phase 2 | Redis Rate Limiting is stubbed or falls back to in-memory. | HIGH | `security/rate-limit.ts` | Implement `@upstash/ratelimit` without fallback to memory for production. | E2E and unit tests on missing configs. | OPEN | YES |
| RISK-03 | Phase 3A | S3 Object Storage is mock/stubbed. | HIGH | `files/infrastructure/storage.ts` | Implement AWS S3 SDK for JavaScript v3 with R2/MinIO support. | Integration tests uploading/downloading objects. | OPEN | YES |
| RISK-04 | Phase 3A | MFA is not fully implemented (DB models exist, but no enrollment or step-up logic). | HIGH | `admin-context`, Auth | Implement TOTP (`otplib`) and require step-up for sensitive actions. | E2E step-up failure and success tests. | OPEN | YES |
| RISK-05 | Phase 3A | No production startup validation to prevent misconfigurations (like falling back to memory). | HIGH | Application Startup | Add strict `.env` validation checking for mock adapters in prod. | Test suite enforcing failure on bad configs. | OPEN | YES |
| RISK-06 | Phase 3B | Admin Destructive Actions are not protected by step-up auth or explicit workflows. | MEDIUM | Admin Portal | Add step-up logic, confirmations, reason entry, and transactions. | Playwright role-security tests. | OPEN | YES |
| RISK-07 | Phase 3A | Backup, Restore, and DR plans are absent. | HIGH | Infrastructure | Implement backup scripts and document the RTO/RPO policies. | Conduct a full restore drill on a local test DB. | OPEN | YES |
| RISK-08 | Phase 3B | Production Environment CI gates are missing secret scans and e2e Playwright suites. | MEDIUM | GitHub Actions / CI | Update CI workflow to include Playwright, Secret Scanning, axe-core. | CI passes successfully. | OPEN | YES |
| RISK-09 | Phase 2 | Brand Logo uses JPEG reference instead of production SVG/transparent PNG. | LOW | Public Website | Acquire final SVG from business owner and replace. | Visual verification. | OPEN | NO |

## Definitions
- **Severity**: Critical (immediate breach/data loss), High (major security bypass or functional failure), Medium (circumstantial risk), Low (cosmetic/tech debt).
- **Prod Blocker**: YES (Must be resolved before PRODUCTION READY verdict), NO (Can be deferred to post-launch).
