# Admin Portal Architecture

## Overview

The Admin Portal (`/admin`) is an internal Next.js App Router application segment for ZOOMA operations staff. It operates within the same Next.js application but uses a completely independent authorization context from the Client Portal.

## Security Architecture

```
┌──────────────────────────────────────────────────┐
│                  Browser Request                  │
└────────────────────────┬─────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────┐
│        proxy.ts (Next.js Middleware)              │
│  - Session cookie presence check                  │
│  - Returns early redirect to /login if missing    │
└────────────────────────┬─────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────┐
│         Admin Layout (layout.tsx)                 │
│  requireAdminContext({ permission: 'dashboard' }) │
│  - Session validation                             │
│  - ZOOMA_INTERNAL_TENANT_ID env check             │
│  - Internal membership DB query                   │
│  - Tenant kind = INTERNAL check                   │
│  - Permission check                               │
└────────────────────────┬─────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────┐
│         Admin Page (page.tsx)                     │
│  requireAdminContext({ permission: 'X' })         │  ← Independent auth
│  adminService.getSomething(ctx, params)           │  ← Passes context
└────────────────────────┬─────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────┐
│         Admin Services (admin-services.ts)        │
│  - All queries scoped with ctx                    │
│  - Cross-tenant: verify tenantId match            │
│  - Return only safe, typed data                   │
└────────────────────────┬─────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────┐
│         Prisma / PostgreSQL                       │
└──────────────────────────────────────────────────┘
```

## Module Structure

```
src/
├── app/admin/
│   ├── _components/
│   │   ├── admin-sidebar.tsx    # Permission-aware navigation
│   │   └── admin-header.tsx     # Page title + logout
│   ├── layout.tsx               # Auth gate + shell
│   ├── page.tsx                 # Dashboard metrics
│   ├── clients/
│   │   ├── page.tsx             # Client list
│   │   └── [clientId]/page.tsx  # Client detail
│   ├── projects/
│   │   ├── page.tsx
│   │   └── [projectId]/page.tsx
│   ├── support/
│   │   ├── page.tsx
│   │   └── [ticketId]/page.tsx
│   ├── audit/page.tsx           # SUPER_ADMIN only
│   ├── team/page.tsx
│   ├── subscriptions/page.tsx
│   ├── invoices/page.tsx
│   ├── crm/page.tsx
│   ├── websites/page.tsx
│   ├── content/page.tsx
│   ├── approvals/page.tsx
│   ├── sales-agents/page.tsx
│   ├── reports/page.tsx
│   └── settings/page.tsx
├── modules/
│   ├── auth/application/
│   │   ├── admin-context.ts     # requireAdminContext()
│   │   └── admin-startup-check.ts
│   └── admin/application/
│       └── admin-services.ts    # All admin data queries
└── lib/http/
    └── cache.ts                 # PRIVATE_NO_STORE helper
```

## Key Design Decisions

### Canonical Internal Tenant
- Identified by `ZOOMA_INTERNAL_TENANT_ID` environment variable
- Must have `kind = INTERNAL` in the database
- Never hardcoded in source code

### Permission-Based Authorization
- No `if (role === 'SUPER_ADMIN')` bypasses in page code
- Every protected operation specifies its required permission
- `requireAdminContext({ permission: 'admin.X' })` is the single gate

### Thin Server Actions
Admin mutations (Phase 3B2+) must follow:
1. `requireAdminContext()` — resolve auth
2. Zod schema validation — reject unknown fields
3. Application service call — enforce business rules
4. Audit event recording
5. Safe typed result return

### Cache Security
All admin responses must include `Cache-Control: private, no-store` to prevent CDN/browser caching of sensitive data.
