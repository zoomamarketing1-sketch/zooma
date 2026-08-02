const fs = require('fs')

const migrationFile = '/home/moayad/Desktop/zooma/prisma/migrations/20260801224354_phase_6b_conversations_assignments/migration.sql'

const extraSql = `
-- Manual additions for Phase 6B constraints

-- 1. Exactly one work-item target check
ALTER TABLE "WorkAssignment" ADD CONSTRAINT "WorkAssignment_one_target_check" CHECK (
  num_nonnulls(
    "conversationId",
    "projectId",
    "taskId",
    "ticketId",
    "serviceRequestId"
  ) = 1
);

-- 2. One active primary per assignment
CREATE UNIQUE INDEX work_assignment_one_active_primary
ON "WorkAssignmentMember" ("assignmentId")
WHERE "memberType" = 'PRIMARY'
  AND "endedAt" IS NULL;

-- 3. One active assignment per employee
CREATE UNIQUE INDEX work_assignment_one_active_employee
ON "WorkAssignmentMember" ("assignmentId", "employeeId")
WHERE "endedAt" IS NULL;
`;

fs.appendFileSync(migrationFile, extraSql);
console.log('Migration SQL appended successfully!')
