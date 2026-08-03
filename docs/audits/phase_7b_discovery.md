# Phase 7B Discovery: Staff Workspaces, Design Delivery, and Client Collaboration

## 1. Existing Reusable Models

*   **Project**: Represents a top-level client initiative. Already has `status`, `tenantId`, `workAssignments`, `tasks`, `conversations`.
*   **Task**: General project work item. Has `status` and `workAssignments`.
*   **WorkAssignment & WorkAssignmentMember**: Robust assignment model supporting multiple members and history. Links to Projects, Tasks, Conversations.
*   **Conversation & ConversationMessage**: Secure tenant-isolated communications supporting multiple channels, authors (Client/Staff/System), and visibility.
*   **FileAsset**: Tenant-scoped, secure file tracking. Has `visibility` (`PRIVATE`, `PORTFOLIO_PUBLIC`, etc) and `status`.
*   **Notification**: Tracks user notifications.
*   **OutboxEvent**: Safely queues transactional system updates and emails.
*   **AuditEvent**: Tracks system operations and context.

## 2. Missing Capabilities (To Be Added)

*   **ProjectBrief**: Structured requirements for a project (title, objective, direction, status, version).
*   **DesignDeliverable**: Tracks a deliverable within a project (type, status, currentVersion, visibility, deadlines).
*   **DesignDeliverableVersion**: Immutable history of deliverable changes linking to `FileAsset`.
*   **RevisionRequest**: Tracks client-requested changes, linking to a specific deliverable version, with priority and deadlines.
*   **DeliverableFeedback**: Tracks specific client feedback strings on a given deliverable version.
*   **Client Deliverables UI**: Missing interfaces for clients to view versions, request changes, and approve.
*   **Designer Workspace**: Missing `/staff/design` workflow.
*   **Delivery Workload**: Missing `/admin/delivery` dashboards.

## 3. Models That Must Not Be Duplicated

*   Do not create another `StaffAssignment` model; reuse `WorkAssignment`.
*   Do not create another `Chat` or `Message` model; reuse `Conversation` and `ConversationMessage`.
*   Do not create duplicate task models; extend or utilize the existing `Task`.
*   Do not create another file metadata table; reuse `FileAsset`.

## 4. Permission Boundaries

*   **Internal Staff**: Access is granted strictly via active `Membership` in the `INTERNAL` tenant along with effective `Permission` records.
*   **Designers**: Need specific `design.*` permissions (e.g., `design.deliverables.create`).
*   **Clients**: Allowed only inside `/portal`, strictly confined to their `tenantId`.

## 5. Assignment Rules

*   A designer or employee can only read projects, tasks, and conversations they are assigned to (via `WorkAssignmentMember`).
*   Access drops instantly if the assignment is removed or membership is suspended.

## 6. File Visibility Rules

*   Working design source files remain `PRIVATE`.
*   When a deliverable is published to a client, the asset may be cloned or classified as `CLIENT_DELIVERABLE`.
*   Clients cannot see previous rejected internal versions.

## 7. Client-Visible vs. Internal Data

*   **Internal Only**: Internal reviews, internal changes requested, internal briefs, internal feedback, employee assignment notes.
*   **Client-Visible**: Only approved briefs, published deliverables, and client-generated feedback/revisions. Data must be sanitized through explicit DTO boundaries.

## 8. Proposed Routes

*   **Staff General**: `/staff`, `/staff/tasks`, `/staff/projects`
*   **Designers**: `/staff/design`, `/staff/design/projects`, `/staff/design/deliverables`
*   **Delivery Managers**: `/admin/delivery`, `/admin/delivery/review`, `/admin/delivery/workload`
*   **Clients**: `/portal/project/deliverables`, `/portal/project/deliverables/[id]`

## 9. Proposed Migration

*   A single migration `phase_7b_staff_design_delivery` to create the new tables: `ProjectBrief`, `DesignDeliverable`, `DesignDeliverableVersion`, `RevisionRequest`, `DeliverableFeedback`.
*   Extend `FileVisibility` enum (if necessary).
*   Extend `Permission` seeds for design workflow.

## 10. Explicitly Excluded Features

*   Payroll, salaries, biometric attendance.
*   External freelancer marketplace.
*   Payment gateway.
*   AI design generation.
*   Production deployment (within Phase 7B context).
