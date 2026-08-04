# Post-Login Route Audit

| Route | Source file | Current classification | Permission | Tenant scope | Data source | Services/actions | Functional operations | Missing operations | Missing UI states | Test coverage | Recommended action |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `/admin` | `src/app/admin/page.tsx` | `PARTIALLY_FUNCTIONAL` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/approvals` | `src/app/admin/approvals/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/audit` | `src/app/admin/audit/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/clients` | `src/app/admin/clients/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/clients/[clientId]` | `src/app/admin/clients/[clientId]/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/clients/[clientId]/intelligence` | `src/app/admin/clients/[clientId]/intelligence/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/clients/[clientId]/package` | `src/app/admin/clients/[clientId]/package/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/content` | `src/app/admin/content/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/crm` | `src/app/admin/crm/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/crm/leads` | `src/app/admin/crm/leads/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/crm/opportunities` | `src/app/admin/crm/opportunities/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/delivery` | `src/app/admin/delivery/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/exports` | `src/app/admin/exports/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/exports/[exportJobId]` | `src/app/admin/exports/[exportJobId]/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/intelligence` | `src/app/admin/intelligence/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/invoices` | `src/app/admin/invoices/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/packages` | `src/app/admin/packages/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/packages/new` | `src/app/admin/packages/new/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/packages/[packageId]` | `src/app/admin/packages/[packageId]/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/packages/[packageId]/versions` | `src/app/admin/packages/[packageId]/versions/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/packages/[packageId]/versions/[versionId]` | `src/app/admin/packages/[packageId]/versions/[versionId]/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/package-usage` | `src/app/admin/package-usage/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/projects` | `src/app/admin/projects/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/projects/[projectId]` | `src/app/admin/projects/[projectId]/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/reports` | `src/app/admin/reports/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/sales-agents` | `src/app/admin/sales-agents/page.tsx` | `PLACEHOLDER` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/security` | `src/app/admin/security/page.tsx` | `FULLY_FUNCTIONAL` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/security/events` | `src/app/admin/security/events/page.tsx` | `FULLY_FUNCTIONAL` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/security/events/[eventId]` | `src/app/admin/security/events/[eventId]/page.tsx` | `FULLY_FUNCTIONAL` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/security/blocks` | `src/app/admin/security/blocks/page.tsx` | `FULLY_FUNCTIONAL` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/security/blocks/[blockId]` | `src/app/admin/security/blocks/[blockId]/page.tsx` | `FULLY_FUNCTIONAL` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/security/appeals` | `src/app/admin/security/appeals/page.tsx` | `FULLY_FUNCTIONAL` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/security/appeals/[appealId]` | `src/app/admin/security/appeals/[appealId]/page.tsx` | `FULLY_FUNCTIONAL` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/settings` | `src/app/admin/settings/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/subscriptions` | `src/app/admin/subscriptions/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/support` | `src/app/admin/support/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/support/[ticketId]` | `src/app/admin/support/[ticketId]/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/team` | `src/app/admin/team/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/admin/websites` | `src/app/admin/websites/page.tsx` | `UI_SCAFFOLD` | `admin.dashboard.read (varies)` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/portal` | `src/app/portal/page.tsx` | `UI_SCAFFOLD` | `CLIENT membership` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/portal/approvals` | `src/app/portal/approvals/page.tsx` | `UI_SCAFFOLD` | `CLIENT membership` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/portal/content` | `src/app/portal/content/page.tsx` | `UI_SCAFFOLD` | `CLIENT membership` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/portal/exports` | `src/app/portal/exports/page.tsx` | `UI_SCAFFOLD` | `CLIENT membership` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/portal/exports/[exportJobId]` | `src/app/portal/exports/[exportJobId]/page.tsx` | `UI_SCAFFOLD` | `CLIENT membership` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/portal/intelligence` | `src/app/portal/intelligence/page.tsx` | `UI_SCAFFOLD` | `CLIENT membership` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/portal/package` | `src/app/portal/package/page.tsx` | `UI_SCAFFOLD` | `CLIENT membership` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/portal/project` | `src/app/portal/project/page.tsx` | `UI_SCAFFOLD` | `CLIENT membership` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/portal/reports` | `src/app/portal/reports/page.tsx` | `UI_SCAFFOLD` | `CLIENT membership` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/portal/service-requests` | `src/app/portal/service-requests/page.tsx` | `UI_SCAFFOLD` | `CLIENT membership` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/portal/settings` | `src/app/portal/settings/page.tsx` | `UI_SCAFFOLD` | `CLIENT membership` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/portal/settings/security` | `src/app/portal/settings/security/page.tsx` | `UI_SCAFFOLD` | `CLIENT membership` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/portal/subscription` | `src/app/portal/subscription/page.tsx` | `UI_SCAFFOLD` | `CLIENT membership` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/portal/support` | `src/app/portal/support/page.tsx` | `UI_SCAFFOLD` | `CLIENT membership` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/portal/support/[ticketId]` | `src/app/portal/support/[ticketId]/page.tsx` | `UI_SCAFFOLD` | `CLIENT membership` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/portal/usage` | `src/app/portal/usage/page.tsx` | `UI_SCAFFOLD` | `CLIENT membership` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/portal/website` | `src/app/portal/website/page.tsx` | `UI_SCAFFOLD` | `CLIENT membership` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/sales` | `src/app/sales/page.tsx` | `PLACEHOLDER` | `sales.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/sales/commissions` | `src/app/sales/commissions/page.tsx` | `PLACEHOLDER` | `sales.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/sales/deals` | `src/app/sales/deals/page.tsx` | `PLACEHOLDER` | `sales.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/sales/follow-ups` | `src/app/sales/follow-ups/page.tsx` | `PLACEHOLDER` | `sales.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/sales/leads` | `src/app/sales/leads/page.tsx` | `PLACEHOLDER` | `sales.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/sales/performance` | `src/app/sales/performance/page.tsx` | `PLACEHOLDER` | `sales.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/sales/quotes` | `src/app/sales/quotes/page.tsx` | `PLACEHOLDER` | `sales.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/staff` | `src/app/staff/page.tsx` | `UI_SCAFFOLD` | `staff.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/staff/conversations` | `src/app/staff/conversations/page.tsx` | `UI_SCAFFOLD` | `staff.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/staff/conversations/[conversationId]` | `src/app/staff/conversations/[conversationId]/page.tsx` | `UI_SCAFFOLD` | `staff.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/staff/design` | `src/app/staff/design/page.tsx` | `UI_SCAFFOLD` | `staff.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/staff/design/projects` | `src/app/staff/design/projects/page.tsx` | `UI_SCAFFOLD` | `staff.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/staff/design/projects/[projectId]` | `src/app/staff/design/projects/[projectId]/page.tsx` | `UI_SCAFFOLD` | `staff.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/staff/design/briefs/[briefId]` | `src/app/staff/design/briefs/[briefId]/page.tsx` | `UI_SCAFFOLD` | `staff.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/staff/design/deliverables` | `src/app/staff/design/deliverables/page.tsx` | `UI_SCAFFOLD` | `staff.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/staff/design/deliverables/[deliverableId]` | `src/app/staff/design/deliverables/[deliverableId]/page.tsx` | `UI_SCAFFOLD` | `staff.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/staff/design/review` | `src/app/staff/design/review/page.tsx` | `UI_SCAFFOLD` | `staff.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/staff/design/revisions` | `src/app/staff/design/revisions/page.tsx` | `UI_SCAFFOLD` | `staff.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/staff/design/revisions/[revisionId]` | `src/app/staff/design/revisions/[revisionId]/page.tsx` | `UI_SCAFFOLD` | `staff.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/staff/files` | `src/app/staff/files/page.tsx` | `UI_SCAFFOLD` | `staff.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/staff/notifications` | `src/app/staff/notifications/page.tsx` | `UI_SCAFFOLD` | `staff.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/staff/projects` | `src/app/staff/projects/page.tsx` | `UI_SCAFFOLD` | `staff.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/staff/projects/[projectId]` | `src/app/staff/projects/[projectId]/page.tsx` | `UI_SCAFFOLD` | `staff.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/staff/tasks` | `src/app/staff/tasks/page.tsx` | `UI_SCAFFOLD` | `staff.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/staff/tasks/[taskId]` | `src/app/staff/tasks/[taskId]/page.tsx` | `UI_SCAFFOLD` | `staff.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
| `/staff/workload` | `src/app/staff/workload/page.tsx` | `UI_SCAFFOLD` | `staff.workspace.read` | Tenant | Prisma | N/A | None | All | All | None | Rebuild/Complete |
