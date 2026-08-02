# Architecture Overview

## Current Status
- **Implemented**: Modular monolith architecture using Next.js App Router (Node.js).
- **Implemented**: PostgreSQL database via Prisma ORM.
- **Abstractions Only**: Background workers (Jobs).

## Design
We use strict boundary separations where UI cannot bypass domain authorization. Every database access requires an authenticated context resolving to a `tenantId`.
