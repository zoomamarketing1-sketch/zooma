# Phase 6D — Client Intelligence, Secure Exports, and Service Packages
## Discovery Document

### 1. Reusable Models
- **Tenant & ClientProfile**: Core tenancy models representing organizations and client-specific data. Used as the anchor for intelligence, packages, and exports.
- **Project, Task, Conversation, WorkAssignment, ServiceRequest, Ticket**: Operational data sources for Health and Engagement scoring.
- **Invoice, Subscription, Plan**: Existing billing concepts that overlap slightly with Service Packages.
- **FileAsset**: Used to store Secure Exports privately.
- **User, Membership, Role, Permission**: For enforcing authorization boundaries.
- **SecurityEvent, AuditEvent, OutboxEvent, Notification**: Core observability and messaging infrastructure for export requests, completion, package changes, etc.

### 2. Existing Package or Billing Concepts
- The schema currently defines `Plan`, `Subscription`, `Invoice`, `InvoiceItem`, `PaymentRecord`, and `Commission`.
- `Plan` is a simple entity (id, name, price, currency, active).
- `ServicePackage` (Phase 6D) will be a separate, versioned entity defining feature entitlements (limits, flags). A Service Package is not automatically a billing product unless explicitly linked (billing is mostly excluded/mocked for now, but `Invoice` data can feed into Health scoring).
- **Source of Truth**: `ServicePackage` and `ClientPackageAssignment` will be the definitive source of truth for **feature entitlements** and **limits**. `Plan` and `Subscription` are strictly for **billing**.

### 3. Schema Conflicts
- `Plan` vs `ServicePackage`: We must not overload `Plan` with complex entitlements. We will create a distinct package domain (`ServicePackage`, `ServicePackageVersion`, `PackageFeature`, `PackageLimit`, `ClientPackageAssignment`, `ClientPackageEntitlement`, `PackageUsageRecord`, `PackageChangeEvent`, `PackageOverride`).
- `FileAsset` vs `ExportArtifact`: We will create `ExportJob` which relates to `FileAsset` (via `fileAssetId`).

### 4. Source-of-Truth Decisions
- **Entitlements**: The `EntitlementService` reading from `ClientPackageAssignment` (and `PackageOverride`) is the source of truth for what a client can do.
- **Client Intelligence**: The `ClientIntelligenceSnapshot` is a point-in-time calculation. It is not the source of truth for the underlying operational data, but it is the source of truth for the *calculated health score* at that point in time.
- **Exports**: The `ExportJob` and its associated `FileAsset` form the source of truth for requested exports.

### 5. Authorization Boundaries
- **Permissions**: We will introduce specific permissions: `client.intelligence.read`, `export.request.client`, `package.create`, etc.
- **Tenant Isolation**: Must be enforced in export queries and intelligence aggregation. A user can only export or view intelligence for their assigned tenant (if client) or allowed tenants (if staff).
- **Internal vs. Client**: Health rules, internal notes, and security signals must NOT leak to the Client DTO. Separate DTOs for `AdminIntelligence` and `ClientIntelligence`.

### 6. Export-Security Risks
- **Spreadsheet Formula Injection**: CSV/XLSX exports could contain `=SUM(...)` or `+cmd`. Must sanitize fields starting with `=`, `+`, `-`, `@`.
- **Cross-Tenant Data Leakage**: Malformed queries could leak data. All queries must strictly scope by `tenantId`.
- **Field Leakage**: Leaking password hashes, IP addresses, internal notes, etc. We must use explicit field allowlists for exports.
- **Dangling Access**: Revoked permissions or expired jobs. Storage must be cleaned up, and download URLs must enforce real-time auth checks, not just signed URLs.

### 7. Migration Plan
- Create models:
  - `ClientIntelligenceSnapshot`
  - `ExportJob`
  - `ServicePackage`, `ServicePackageVersion`, `PackageFeature`, `PackageLimit`, `ClientPackageAssignment`, `ClientPackageEntitlement`, `PackageUsageRecord`, `PackageChangeEvent`, `PackageOverride`
- Add new permissions to the `Permission` enum/seeder.
- Create migration using `pnpm prisma migrate dev --create-only --name phase_6d_intelligence_exports_packages` and inspect SQL.
- Run migrations and test against existing database safely.

### 8. Routes to Add
- **Admin**:
  - `/admin/clients/[clientId]/intelligence`
  - `/admin/intelligence`
  - `/admin/packages`, `/admin/packages/new`, `/admin/packages/[packageId]`
  - `/admin/clients/[clientId]/package`, `/admin/package-usage`
- **Client Portal**:
  - `/portal/overview` (Intelligence, Package status, Exports)
- **API/Internal**:
  - `/api/internal/cron/intelligence-refresh`
  - `/api/internal/cron/export-worker`
  - `/api/downloads/export`

### 9. External Dependencies
- File storage for `FileAsset` (already implemented via existing adapters).
- Vercel Cron or similar for job triggers (stubbed internally for Phase 6D).

### 10. Explicitly Excluded Functionality
- Real external payment integration (Phase 7+).
- Unrelated CRM changes.
- AI-generation of reports (AI is excluded).
- PDF generation (if reliable Arabic PDF is too complex, we will mark as NOT IMPLEMENTED or stick to CSV/JSON).
- Broad ORM `include` serialization for exports (must use DTOs).
