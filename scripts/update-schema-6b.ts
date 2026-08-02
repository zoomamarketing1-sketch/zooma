const fs = require('fs')
const path = require('path')

const schemaPath = path.join(__dirname, '../prisma/schema.prisma')
let schema = fs.readFileSync(schemaPath, 'utf8')

// Add to User
schema = schema.replace(
  '  auditEventsActor AuditEvent[]     @relation("ActorUser")',
  '  auditEventsActor AuditEvent[]     @relation("ActorUser")\n  conversationParticipants ConversationParticipant[]\n  conversationReadStates ConversationReadState[]\n  workAssignments WorkAssignmentMember[]'
)

// Add to Tenant
schema = schema.replace(
  '  auditEvents      AuditEvent[]      @relation("TenantEvents")',
  '  auditEvents      AuditEvent[]      @relation("TenantEvents")\n  conversations    Conversation[]'
)

// Add to ClientProfile
schema = schema.replace(
  '  @@index([tenantId])',
  '  conversations    Conversation[]\n\n  @@index([tenantId])'
)

// Add to Project
schema = schema.replace(
  '  tasks   Task[]',
  '  tasks   Task[]\n  conversations Conversation[]\n  workAssignments WorkAssignment[]'
)

// Add to Task
schema = schema.replace(
  '  updatedAt   DateTime @updatedAt',
  '  updatedAt   DateTime @updatedAt\n\n  workAssignments WorkAssignment[]'
)

// Add to ServiceRequest
schema = schema.replace(
  '  @@index([tenantId])',
  '  conversations Conversation[]\n  workAssignments WorkAssignment[]\n\n  @@index([tenantId])'
)

// Add to Ticket
schema = schema.replace(
  '  assignments TicketAssignment[]',
  '  assignments TicketAssignment[]\n  conversations Conversation[]\n  workAssignments WorkAssignment[]'
)

// Add to FileAsset
schema = schema.replace(
  '  @@index([tenantId])',
  '  conversationAttachment ConversationAttachment?\n\n  @@index([tenantId])'
)

const newModels = `
// ----------------------------------------------------------------------
// CONVERSATIONS & MESSAGING (PHASE 6B)
// ----------------------------------------------------------------------

model Conversation {
  id               String   @id @default(cuid())
  tenantId         String
  tenant           Tenant   @relation(fields: [tenantId], references: [id], onDelete: Restrict)
  clientProfileId  String?
  clientProfile    ClientProfile? @relation(fields: [clientProfileId], references: [id], onDelete: SetNull)
  projectId        String?
  project          Project? @relation(fields: [projectId], references: [id], onDelete: SetNull)
  serviceRequestId String?
  serviceRequest   ServiceRequest? @relation(fields: [serviceRequestId], references: [id], onDelete: SetNull)
  ticketId         String?
  ticket           Ticket?  @relation(fields: [ticketId], references: [id], onDelete: SetNull)
  
  subject          String
  channel          String   @default("PORTAL")
  status           String   @default("OPEN")
  priority         String   @default("NORMAL")
  
  lastMessageAt       DateTime?
  lastClientMessageAt DateTime?
  lastStaffMessageAt  DateTime?
  
  createdByUserId  String?
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
  resolvedAt       DateTime?
  closedAt         DateTime?
  version          Int      @default(1)

  messages         ConversationMessage[]
  participants     ConversationParticipant[]
  readStates       ConversationReadState[]
  statusEvents     ConversationStatusEvent[]
  attachments      ConversationAttachment[]
  handoffs         ConversationHandoff[]
  assignments      WorkAssignment[]

  @@index([tenantId])
  @@index([status, priority])
  @@index([lastMessageAt])
  @@index([projectId])
}

model ConversationMessage {
  id             String       @id @default(cuid())
  conversationId String
  conversation   Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  
  authorUserId   String
  authorTenantId String
  authorType     String       @default("CLIENT") // CLIENT, STAFF, SYSTEM
  visibility     String       @default("CLIENT_VISIBLE") // CLIENT_VISIBLE, INTERNAL_ONLY
  messageType    String       @default("TEXT") // TEXT, SYSTEM, ATTACHMENT, STATUS_CHANGE, ASSIGNMENT_CHANGE
  
  sanitizedBody  String
  replyToId      String?
  idempotencyKey String
  
  createdAt      DateTime     @default(now())
  editedAt       DateTime?
  redactedAt     DateTime?

  @@unique([conversationId, authorUserId, idempotencyKey])
  @@index([conversationId, createdAt])
}

model ConversationParticipant {
  id             String       @id @default(cuid())
  conversationId String
  conversation   Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  userId         String
  user           User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  joinedAt       DateTime     @default(now())
  leftAt         DateTime?

  @@unique([conversationId, userId])
}

model ConversationReadState {
  id             String       @id @default(cuid())
  conversationId String
  conversation   Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  userId         String
  user           User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  lastReadMessageId String?
  lastReadAt        DateTime  @default(now())
  unreadCount       Int       @default(0)

  @@unique([conversationId, userId])
}

model ConversationStatusEvent {
  id             String       @id @default(cuid())
  conversationId String
  conversation   Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  
  oldStatus      String?
  newStatus      String
  changedByUserId String?
  reason         String?
  createdAt      DateTime     @default(now())
}

model ConversationAttachment {
  id             String       @id @default(cuid())
  conversationId String
  conversation   Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  fileAssetId    String       @unique
  fileAsset      FileAsset    @relation(fields: [fileAssetId], references: [id], onDelete: Cascade)
  addedByUserId  String
  createdAt      DateTime     @default(now())
}

model ConversationHandoff {
  id               String       @id @default(cuid())
  conversationId   String
  conversation     Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  handoffChannel   String       @default("WHATSAPP")
  targetNumber     String?
  initiatedByUserId String
  createdAt        DateTime     @default(now())
}

model WorkAssignment {
  id               String   @id @default(cuid())
  conversationId   String?
  projectId        String?
  taskId           String?
  ticketId         String?
  serviceRequestId String?

  conversation     Conversation?   @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  project          Project?        @relation(fields: [projectId], references: [id], onDelete: Cascade)
  task             Task?           @relation(fields: [taskId], references: [id], onDelete: Cascade)
  ticket           Ticket?         @relation(fields: [ticketId], references: [id], onDelete: Cascade)
  serviceRequest   ServiceRequest? @relation(fields: [serviceRequestId], references: [id], onDelete: Cascade)

  status           String   @default("ACTIVE")
  source           String?
  reason           String?
  createdBy        String?
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
  version          Int      @default(1)

  members          WorkAssignmentMember[]
}

enum WorkMemberType {
  PRIMARY
  COLLABORATOR
}

model WorkAssignmentMember {
  id           String         @id @default(cuid())
  assignmentId String
  assignment   WorkAssignment @relation(fields: [assignmentId], references: [id], onDelete: Cascade)
  employeeId   String
  employee     User           @relation(fields: [employeeId], references: [id], onDelete: Cascade)
  memberType   WorkMemberType
  assignedBy   String?
  assignedAt   DateTime       @default(now())
  endedAt      DateTime?
  endedBy      String?
  endReason    String?
}

model OutboxEvent {
  id             String   @id @default(cuid())
  eventType      String
  aggregateId    String
  conversationId String?
  payloadVersion String   @default("1")
  payload        Json
  status         String   @default("PENDING") // PENDING, PUBLISHED, FAILED, DEAD_LETTER
  attemptCount   Int      @default(0)
  nextAttemptAt  DateTime @default(now())
  publishedAt    DateTime?
  lastFailureCat String?
  createdAt      DateTime @default(now())

  @@index([status, nextAttemptAt])
}
`
fs.writeFileSync(schemaPath, schema + newModels)
console.log('Schema updated successfully.')
