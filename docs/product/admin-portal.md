# Admin Portal: Product Overview

## Purpose

The `/admin` section of ZOOMA is the internal operations portal for ZOOMA staff. It is strictly separated from the client-facing portal (`/portal`) and the sales portal (`/sales`).

## Access Control

Access is granted exclusively to users who meet ALL of the following criteria:

1. Valid, non-expired, non-revoked server-side session.
2. Active membership in the canonical internal ZOOMA organization (identified by `ZOOMA_INTERNAL_TENANT_ID`).
3. That organization must be classified as `kind: INTERNAL` in the database.
4. The membership must be active.
5. The user must hold a role that includes the required permission for the specific operation.

A user holding an internal-looking role (`OPERATIONS_MANAGER`) in a **client tenant** receives **no admin access**. The tenant kind check prevents privilege escalation.

## Available Modules

| Route | Permission | Description |
|-------|-----------|-------------|
| `/admin` | `admin.dashboard.read` | Platform-wide metrics overview |
| `/admin/clients` | `admin.clients.read` | Client/tenant management |
| `/admin/projects` | `admin.projects.read` | Cross-client project management |
| `/admin/websites` | `admin.websites.read` | Website deployment management |
| `/admin/content` | `admin.content.read` | Content management across clients |
| `/admin/approvals` | `admin.approvals.read` | Approval request management |
| `/admin/support` | `admin.support.read` | Support ticket management |
| `/admin/crm` | `admin.crm.read` | CRM / leads management |
| `/admin/sales-agents` | `admin.sales_agents.read` | Sales agent management |
| `/admin/subscriptions` | `admin.subscriptions.read` | Subscription management |
| `/admin/invoices` | `admin.invoices.read` | Invoice management |
| `/admin/reports` | `admin.reports.read` | Operational reports |
| `/admin/team` | `admin.team.read` | Internal staff management |
| `/admin/audit` | `admin.audit.read` | Platform audit logs (SUPER_ADMIN only) |
| `/admin/settings` | `admin.settings.read` | System settings (SUPER_ADMIN only) |

## Staff Roles and Permission Boundaries

### SUPER_ADMIN
Full platform access. Required for:
- Audit log viewing and export
- Role and permission management
- System settings
- Tenant permanent deletion
- Security provider configuration

### OPERATIONS_MANAGER
Operational management only:
- Clients, Projects, Websites, Content, Approvals, Support
- Operational reports

### SALES_MANAGER
Sales-focused:
- CRM, Leads, Opportunities
- Sales agent management
- Sales reports

### DEVELOPER_SUPPORT
Support-scoped:
- Support tickets
- Limited client identity (for support purposes)
- Website view (for technical support)

## Known Limitations / Phase 3B1

- Sales agents module: data structure pending (Phase 3B2)
- Reports: requires analytics integration (Phase 4)
- MFA step-up for destructive actions: Phase 4
- Email notification on ticket replies: Phase 4
- Tenant suspension/restoration actions: Phase 3B2
