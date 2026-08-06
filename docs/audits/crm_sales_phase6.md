# Route Audit: Phase 6 CRM and Sales Portal

This document registers and verifies the access control matrix, translation compliance, and data exposure levels for all CRM/Sales workspace routes.

## Route List and Authentication

| Route | Purpose | Permissions Required | Tenant Isolation | RTL Checked |
|---|---|---|---|---|
| `/admin/crm` | Dashboard overview of leads | `admin.crm.read` | Global / Multi-Tenant | Yes |
| `/admin/crm/leads` | Redirects to `/admin/crm` | `admin.crm.read` | Global / Multi-Tenant | Yes |
| `/admin/crm/leads/[leadId]` | Detailed view of a lead + timeline | `admin.crm.read` | Global / Multi-Tenant | Yes |
| `/admin/crm/opportunities` | Pipeline board of active deals | `admin.crm.read` | Global / Multi-Tenant | Yes |
| `/admin/crm/opportunities/[opportunityId]` | Opportunity details + version history | `admin.crm.read` | Global / Multi-Tenant | Yes |
| `/admin/sales-agents` | Sales performance overview of all agents | `admin.sales_agents.read` | Global / Multi-Tenant | Yes |
| `/admin/sales-agents/[agentId]` | Agent details + monthly accrued commissions | `admin.sales_agents.read` | Global / Multi-Tenant | Yes |
| `/admin/quotes` | Quotes management console | `admin.quotes.read` | Global / Multi-Tenant | Yes |
| `/admin/quotes/new` | Manual draft quote creation | `admin.quotes.manage` | Global / Multi-Tenant | Yes |
| `/admin/quotes/[quoteId]` | Quote lines + version history details | `admin.quotes.read` | Global / Multi-Tenant | Yes |
| `/sales` | Personal dashboard of assigned sales KPIs | `sales.workspace.read` | Enforced Assigned Agent Scope | Yes |
| `/sales/leads` | List of leads assigned to current agent | `sales.leads.read` | Enforced Assigned Agent Scope | Yes |
| `/sales/leads/[leadId]` | Lead details + scheduling follow-ups | `sales.leads.read` | Enforced Assigned Agent Scope | Yes |
| `/sales/deals` | List of opportunities assigned to agent | `sales.opportunities.read` | Enforced Assigned Agent Scope | Yes |
| `/sales/deals/[dealId]` | Deal details + revision history | `sales.opportunities.read` | Enforced Assigned Agent Scope | Yes |
| `/sales/follow-ups` | Follow-ups and calls queue | `sales.workspace.read` | Enforced Assigned Agent Scope | Yes |
| `/sales/quotes` | Quotes list assigned to agent | `sales.quotes.read` | Enforced Assigned Agent Scope | Yes |
| `/sales/quotes/new` | Create draft quote | `sales.quotes.read` | Enforced Assigned Agent Scope | Yes |
| `/sales/quotes/[quoteId]` | Quote details and revisions | `sales.quotes.read` | Enforced Assigned Agent Scope | Yes |
| `/sales/commissions` | Agent's own commissions log | `sales.commissions.read` | Enforced Assigned Agent Scope | Yes |
| `/sales/performance` | KPIs and performance indicators | `sales.workspace.read` | Enforced Assigned Agent Scope | Yes |
| `/sales/tasks` | Sales tasks queue | `sales.workspace.read` | Enforced Assigned Agent Scope | Yes |
| `/sales/tasks/[taskId]` | Sales task details | `sales.workspace.read` | Enforced Assigned Agent Scope | Yes |
| `/sales/calendar` | Calendar grid view of follow-ups | `sales.workspace.read` | Enforced Assigned Agent Scope | Yes |
| `/sales/settings` | Profile and secure settings | `sales.workspace.read` | Enforced Assigned Agent Scope | Yes |
| `/q/[token]` | Public customer quote review portal | None (Uses secure 32-byte token lookup) | Token Bound | Yes |

## Security Policy Enforcement

1. **Tenant Isolation**: Admin routes query multi-tenant records using the validated tenant context. Sales workspace routes enforce the active internal tenant ID combined with the agent's user ID to prevent cross-agent data exposure.
2. **Sequential Quote Numbering**: Sequentially assigned in format `Q-YYYY-NNNNNN` via transactional sequences in the DB to avoid gap duplication.
3. **External Quote Access**: Handled through unique, hashed, 7-day TTL tokens stored as SHA-256 hashes in the database.
4. **Idempotency Protection**: Enforced on critical transitions like Deal Conversion and Quote Decisions using standard idempotency keys.
