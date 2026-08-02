# Data Model

## Current Status
- **Implemented and Verified**: 42+ entities covering Tenancy, CRM, Projects, Support, and Billing.
- **Implemented**: Soft deletion pattern (using `deletedAt`).
- **Implemented**: Safe monetary handling (Integers).

## Design
Strict referential integrity. No cascading deletes for financial/audit data.
