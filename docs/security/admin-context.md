# Admin Security: Context and Authorization

## Overview

Admin Portal authorization is enforced via `requireAdminContext()` from `src/modules/auth/application/admin-context.ts`.

## Design Principles

1. **Nothing comes from the browser.** No tenant ID, role, permission, user ID, or membership ID submitted by the browser is accepted as proof of admin authority.
2. **All authorization is server-side and database-backed.** Every request independently resolves context from the session token.
3. **Deny by default.** A user without the explicit required permission is redirected to `/forbidden`.
4. **Internal tenant kind check.** Even if a user holds a role named `SUPER_ADMIN` inside a client tenant, they are rejected. The `kind: INTERNAL` check is mandatory.

## `requireAdminContext(options?)`

```ts
const ctx = await requireAdminContext({ permission: 'admin.clients.read' })
```

Resolves:
1. Session via `validateSession()` — redirects to `/login` if invalid.
2. `ZOOMA_INTERNAL_TENANT_ID` from env — throws if missing.
3. Active membership for the user in that exact tenant.
4. Tenant `kind === 'INTERNAL'` check — throws on mismatch.
5. Permissions collection from all active roles on the membership.
6. Permission check if `options.permission` provided — redirects to `/forbidden`.

Returns `AdminContext`:

```ts
{
  userId: string
  sessionId: string
  internalTenantId: string
  internalMembershipId: string
  roleNames: string[]
  permissions: Set<string>
  hasPermission: (action: string) => boolean
}
```

## Permission Check Pattern

All admin pages and server actions call `requireAdminContext()` independently:

```ts
// Page or Server Action
const ctx = await requireAdminContext({ permission: 'admin.projects.update' })
// Now ctx is proven valid. Use it to call service layer.
await updateTenantProject(ctx, { targetTenantId, projectId, input })
```

The layout also calls `requireAdminContext()` for early redirect on the minimal `admin.dashboard.read` permission. This is a UX guard only. Every page still independently verifies its own required permission.

## Environment Configuration

| Variable | Required | Description |
|----------|----------|-------------|
| `ZOOMA_INTERNAL_TENANT_ID` | **Yes** | Database ID of the canonical internal ZOOMA tenant |

The startup check (`admin-startup-check.ts`) verifies:
- `ZOOMA_INTERNAL_TENANT_ID` is set and non-empty
- The referenced tenant exists
- The tenant has `kind = INTERNAL`

## Audit Events

Every sensitive cross-tenant operation must record an `AuditEvent` including:
- `actorId` — staff user ID
- `tenantId` — target client tenant ID
- `targetResourceType` — e.g., `PROJECT`, `TICKET`
- `targetResourceId` — specific resource ID
- `eventType` — action name
- `outcome` — `SUCCESS` or `FAILURE`
- `ipAddress`, `userAgent` — from request headers
