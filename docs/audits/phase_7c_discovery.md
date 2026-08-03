# Phase 7C Discovery

## 1. Reusable Models

*   **`Project`**: Existing core entity. Needs fields for execution statuses or we can map existing `status` to execution statuses. Needs a `tenantId` (already exists).
*   **`Task`**: Exists, but needs significant extension (`tenantId`, `priority`, `primaryAssigneeId`, `dueDate`, `startDate`, `completedDate`, `estimatedEffort`, `actualEffort`, `version`, `reporterId`).
*   **`WorkAssignment` / `WorkAssignmentMember`**: Exists and handles staff assignments. Should be used for Task and Project assignments instead of duplicating assignment logic.
*   **`Conversation` / `ConversationMessage`**: Exists and handles all chat communication. Must not be duplicated for internal comments.
*   **`DesignDeliverable` / `RevisionRequest` / `ApprovalRequest`**: Exist and handle the delivery workflow.
*   **`Notification` / `OutboxEvent`**: Exist for system alerts and reliable processing.
*   **`AuditEvent`**: Exists for compliance and history.
*   **`FileAsset`**: Exists for storage.

## 2. Missing Collaboration Capabilities

*   **Task Dependencies**: Need `TaskDependency` model to track `BLOCKS`, `REQUIRES`, `RELATED`.
*   **Task Checklists**: Need `TaskChecklistItem` model for sub-task tracking.
*   **Internal Work Comments**: Need `WorkComment` model for contextual, non-chat communication on tasks/projects/handoffs.
*   **Mentions**: Need `WorkMention` model.
*   **Watchers**: Need `WorkWatcher` model to track notification subscriptions.
*   **Handoffs**: Need `WorkHandoff` model to manage cross-team transitions securely.
*   **Blockers**: Need `WorkBlocker` model to track execution impediments.
*   **Milestones**: Need `ProjectMilestone` model to track high-level progress.
*   **Client Updates**: Need `ClientProgressUpdate` and `ClientActionRequest` models for controlled external communication.
*   **Availability**: Need `StaffAvailability` model for capacity planning.

## 3. Models That Must Not Be Duplicated

*   `ConversationMessage`: Do not build a second chat system. Use `WorkComment` only for specific item annotations, not general chat.
*   `WorkAssignment`: Do not build a new assignment table. Use `WorkAssignment` referencing the `Task` or `Project`.
*   `Notification`: Use the existing model.

## 4. Internal vs. Client-Visible Content

*   **Internal**: `WorkComment` (unless `visibility=CLIENT_SHARED`), `WorkBlocker` details, internal estimates (`estimatedEffort`), `StaffAvailability` private notes, `WorkHandoff`.
*   **Client-Visible**: `ClientProgressUpdate` (approved summary), `ClientActionRequest`, `ProjectMilestone` (if `clientVisible=true`), `DesignDeliverable` (if `clientVisible=true`).

## 5. Permission Boundaries

New execution permissions required:
*   `execution.projects.read_assigned`, `execution.projects.manage`
*   `execution.tasks.read_assigned`, `execution.tasks.create`, `execution.tasks.manage`
*   `collaboration.comments.read`, `collaboration.comments.create`, `collaboration.mentions.create`
*   `planning.calendar.read_own`, `planning.capacity.read`, `planning.availability.manage_own`
*   `client.progress.publish`

Authorization must verify `tenantId` and `WorkAssignment` membership, not just roles.

## 6. Proposed Schema Additions

We will add the following models to `prisma/schema.prisma`:
*   `TaskDependency`
*   `TaskChecklistItem`
*   `WorkComment`
*   `WorkMention`
*   `WorkWatcher`
*   `WorkHandoff`
*   `WorkBlocker`
*   `ProjectMilestone`
*   `ClientProgressUpdate`
*   `ClientActionRequest`
*   `StaffAvailability`
(Along with extending `Task` and `Project` appropriately.)

## 7. Proposed Routes

**Admin/Execution**:
*   `/admin/execution/projects`
*   `/admin/execution/tasks`
*   `/admin/execution/blockers`
*   `/admin/execution/handoffs`
*   `/admin/execution/calendar`

**Staff**:
*   `/staff/projects/[projectId]/board`
*   `/staff/projects/[projectId]/timeline`
*   `/staff/tasks/[taskId]`
*   `/staff/calendar`

**Portal**:
*   `/portal/project/progress`
*   `/portal/project/actions`

## 8. Migration Plan

1.  Update `schema.prisma` with new models and fields.
2.  Run `pnpm prisma migrate dev --create-only --name phase_7c_staff_collaboration_execution`.
3.  Review the generated SQL.
4.  Run `pnpm prisma migrate deploy`.
5.  Generate Prisma client.

## 9. External Dependencies

*   No new infrastructure dependencies required. We reuse PostgreSQL, Redis (for Upstash ratelimiting), and existing Outbox patterns.

## 10. Explicit Exclusions

*   No Payroll or Salary calculations.
*   No AI employee scoring.
*   No real-time WebSockets (we use polling/outbox).
*   No full HR management system.
*   No Public freelancer marketplace.

