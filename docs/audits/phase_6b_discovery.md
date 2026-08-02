# Phase 6B Discovery

## Existing Models
- **Identity & Tenancy**: `User`, `Tenant`, `Membership`, `Role`, `Permission`, `AuditEvent`, `SecurityEvent`.
- **CRM & Projects**: `ClientProfile`, `Project`, `Task`.
- **Support**: `Ticket`, `TicketMessage`, `TicketAssignment`, `ServiceRequest`.
- **System**: `Notification`, `FileAsset`.
- **StaffProfile**: Not explicitly defined in Prisma, staff members belong to the `INTERNAL` tenant.
- **Outbox**: No existing outbox model, need to create `MessageOutboxEvent` or `OutboxEvent`.

## Existing Routes
- **Admin**: `/admin/support`, `/admin/projects`, `/admin/team`, `/admin/clients`, etc.
- **Portal**: `/portal/support`, `/portal/service-requests`, `/portal/project`, etc.

## Authorization & Security Boundaries
- Tenant isolation is strictly enforced via `tenantId` in queries.
- Client Memberships distinguish user access.
- Role-based permissions (`Permission`, `RolePermission`) control access.
- Identity is server-authoritative.

## Schema Conflicts & Migration Plan
- Existing `Ticket`, `TicketMessage`, `TicketAssignment` overlap with the `Conversation` domain.
- We will replace `TicketAssignment` and other assignment patterns with a new explicit assignment table design for `WorkAssignment` or explicit domain-specific assignment tables to enforce strict referential integrity.
- We will introduce `Conversation`, `ConversationMessage`, `ConversationParticipant`, `ConversationAttachment`, `ConversationReadState`, and `ConversationHandoff` models to fully meet the detailed requirements (since existing `Ticket` is very basic and lacks visibility scoping, idempotency keys, etc.).
- Outbox pattern will be implemented via an `OutboxEvent` table.

## Routes to Add
- `/portal/chat`
- `/portal/chat/[conversationId]`
- `/admin/conversations`
- `/admin/conversations/[conversationId]`
- `/admin/assignments`

## Risks & Assumptions
- Strict isolation requires careful authorization guards on all read/write operations.
- WhatsApp handoff requires tracking external status without syncing back yet.
- A robust polling mechanism is needed as a fallback until a real-time provider (e.g., Pusher, Soketi) is officially added.
