const fs = require('fs')

const schemaPath = '/home/moayad/Desktop/zooma/prisma/schema.prisma'
let schema = fs.readFileSync(schemaPath, 'utf8')

function addRelation(modelName, relationString) {
  const regex = new RegExp(`(model ${modelName} \\{[\\s\\S]*?\\n)(\\})`)
  schema = schema.replace(regex, `$1  ${relationString}\n$2`)
}

// Add relations to User
addRelation('User', 'conversationParticipants ConversationParticipant[]\n  conversationReadStates   ConversationReadState[]\n  workAssignments          WorkAssignmentMember[]')

// Add relations to Tenant
addRelation('Tenant', 'conversations Conversation[]')

// Add relations to ClientProfile
addRelation('ClientProfile', 'conversations Conversation[]')

// Add relations to Project
addRelation('Project', 'conversations Conversation[]\n  workAssignments WorkAssignment[]')

// Add relations to Task
addRelation('Task', 'workAssignments WorkAssignment[]')

// Add relations to ServiceRequest
addRelation('ServiceRequest', 'conversations Conversation[]\n  workAssignments WorkAssignment[]')

// Add relations to Ticket
addRelation('Ticket', 'conversations Conversation[]\n  workAssignments WorkAssignment[]')

// Add relations to FileAsset
addRelation('FileAsset', 'conversationAttachment ConversationAttachment?')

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
fs.writeFileSync(schemaPath, schema + '\n' + newModels)
console.log('Safe schema update completed!')
