# Admin Security: Permissions Matrix

## Permission Definitions

All permissions follow the format `admin.<module>.<action>`.

## Full Permission List

```text
admin.dashboard.read

admin.clients.read
admin.clients.create
admin.clients.update
admin.clients.suspend
admin.clients.restore

admin.projects.read
admin.projects.create
admin.projects.update
admin.projects.assign

admin.websites.read
admin.websites.update
admin.websites.deploy

admin.content.read
admin.content.update
admin.content.assign

admin.approvals.read
admin.approvals.manage

admin.support.read
admin.support.reply
admin.support.assign
admin.support.change_status

admin.crm.read
admin.crm.manage
admin.crm.assign

admin.subscriptions.read
admin.subscriptions.manage

admin.invoices.read
admin.invoices.create
admin.invoices.correct

admin.team.read
admin.team.manage

admin.sales_agents.read
admin.sales_agents.manage

admin.reports.read
admin.reports.export

admin.audit.read
admin.audit.export

admin.settings.read
admin.settings.manage

admin.security.manage
admin.roles.manage
admin.permissions.manage
admin.tenants.purge
```

## Role → Permission Matrix

| Permission | SUPER_ADMIN | OPERATIONS_MANAGER | SALES_MANAGER | DEVELOPER_SUPPORT |
|-----------|:-----------:|:-----------------:|:-------------:|:-----------------:|
| admin.dashboard.read | ✓ | ✓ | ✓ | ✓ |
| admin.clients.read | ✓ | ✓ | ✓ | ✓ |
| admin.clients.create | ✓ | ✓ | — | — |
| admin.clients.update | ✓ | ✓ | — | — |
| admin.clients.suspend | ✓ | ✓ | — | — |
| admin.clients.restore | ✓ | ✓ | — | — |
| admin.projects.read | ✓ | ✓ | — | — |
| admin.projects.create | ✓ | ✓ | — | — |
| admin.projects.update | ✓ | ✓ | — | — |
| admin.projects.assign | ✓ | ✓ | — | — |
| admin.websites.read | ✓ | ✓ | — | ✓ |
| admin.websites.update | ✓ | ✓ | — | — |
| admin.websites.deploy | ✓ | ✓ | — | — |
| admin.content.read | ✓ | ✓ | — | — |
| admin.content.update | ✓ | ✓ | — | — |
| admin.content.assign | ✓ | ✓ | — | — |
| admin.approvals.read | ✓ | ✓ | — | — |
| admin.approvals.manage | ✓ | ✓ | — | — |
| admin.support.read | ✓ | ✓ | — | ✓ |
| admin.support.reply | ✓ | ✓ | — | ✓ |
| admin.support.assign | ✓ | ✓ | — | — |
| admin.support.change_status | ✓ | ✓ | — | ✓ |
| admin.crm.read | ✓ | — | ✓ | — |
| admin.crm.manage | ✓ | — | ✓ | — |
| admin.crm.assign | ✓ | — | ✓ | — |
| admin.subscriptions.read | ✓ | — | — | — |
| admin.subscriptions.manage | ✓ | — | — | — |
| admin.invoices.read | ✓ | — | — | — |
| admin.invoices.create | ✓ | — | — | — |
| admin.invoices.correct | ✓ | — | — | — |
| admin.team.read | ✓ | — | — | — |
| admin.team.manage | ✓ | — | — | — |
| admin.sales_agents.read | ✓ | — | ✓ | — |
| admin.sales_agents.manage | ✓ | — | ✓ | — |
| admin.reports.read | ✓ | ✓ | ✓ | — |
| admin.reports.export | ✓ | ✓ | ✓ | — |
| admin.audit.read | ✓ | — | — | — |
| admin.audit.export | ✓ | — | — | — |
| admin.settings.read | ✓ | — | — | — |
| admin.settings.manage | ✓ | — | — | — |
| admin.security.manage | ✓ | — | — | — |
| admin.roles.manage | ✓ | — | — | — |
| admin.permissions.manage | ✓ | — | — | — |
| admin.tenants.purge | ✓ | — | — | — |

## Privilege Escalation Prevention

- Operations Manager **cannot** assign `SUPER_ADMIN` to any user.
- The browser must **never** submit permission arrays or role names.
- Server always derives permissions from the database membership.
- A role name alone (e.g., `SUPER_ADMIN`) stored inside a **client tenant** membership grants **no** admin access.
