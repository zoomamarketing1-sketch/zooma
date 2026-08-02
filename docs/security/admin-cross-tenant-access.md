# Admin Security: Cross-Tenant Access

## Principles

Admin staff can view and operate on data across multiple client tenants. This access is:

1. **Explicit** — The operation targets a named `targetTenantId`.
2. **Permission-controlled** — The staff member must have the required permission.
3. **Audited** — Every sensitive cross-tenant mutation creates an `AuditEvent`.
4. **Server-verified** — The service layer verifies the resource actually belongs to `targetTenantId`.

## Pattern

```ts
// In an Admin Server Action or Route Handler:
const ctx = await requireAdminContext({ permission: 'admin.projects.update' })

// targetTenantId comes from the URL or request body
// but is NEVER used as proof of ownership by itself
await updateTenantProject(ctx, {
  targetTenantId,  // used to scope the query
  projectId,
  input,
})

// In the service function:
const project = await prisma.project.findFirst({
  where: { id: projectId, tenantId: targetTenantId }
})
if (!project) throw new Error('Not found or tenant mismatch')
```

## What is Audited

Every cross-tenant sensitive operation should record:

| Field | Description |
|-------|-------------|
| `actorId` | Staff user ID |
| `tenantId` | Target client tenant ID |
| `targetResourceType` | e.g., `PROJECT`, `TICKET`, `INVOICE` |
| `targetResourceId` | The specific resource ID |
| `eventType` | Action name, e.g., `ADMIN_PROJECT_STATUS_CHANGED` |
| `outcome` | `SUCCESS` or `FAILURE` |
| `metadata` | Sanitized diff or context (no secrets) |
| `ipAddress` | From request headers |
| `userAgent` | From request headers |

## Separation Levels

| Category | Example | Access Pattern |
|----------|---------|----------------|
| Platform aggregates | Total client count | `prisma.tenant.count()` — no tenant scoping |
| Tenant-specific read | Project list for Client A | `where: { tenantId: targetId }` |
| Tenant-specific mutation | Update project status | `findFirst({ where: { id, tenantId } })` then update |
| Security-sensitive | Permanent tenant deletion | `SUPER_ADMIN` only + step-up auth (Phase 4) |

## What is Never Exposed

- Raw session tokens
- Magic link tokens
- MFA secrets or recovery codes
- Password hashes
- Payment provider credentials
- API keys or storage credentials
- Complete HTTP request bodies with sensitive headers
