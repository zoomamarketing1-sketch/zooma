ALTER TABLE "WorkAssignment" ADD CONSTRAINT "WorkAssignment_one_target_check" CHECK (
  (
    (CASE WHEN "conversationId" IS NOT NULL THEN 1 ELSE 0 END) +
    (CASE WHEN "projectId" IS NOT NULL THEN 1 ELSE 0 END) +
    (CASE WHEN "ticketId" IS NOT NULL THEN 1 ELSE 0 END) +
    (CASE WHEN "serviceRequestId" IS NOT NULL THEN 1 ELSE 0 END)
  ) = 1
);