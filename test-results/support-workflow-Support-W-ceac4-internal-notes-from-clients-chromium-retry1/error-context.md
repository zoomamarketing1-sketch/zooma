# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: support-workflow.spec.ts >> Support Workflow >> Support workflow isolates internal notes from clients
- Location: e2e/support-workflow.spec.ts:54:7

# Error details

```
Error: Support user needed
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test'
  2  | import { PrismaClient } from '@prisma/client'
  3  | import { ConversationService } from '../src/modules/conversations/application/conversation-service'
  4  | 
  5  | const prisma = new PrismaClient()
  6  | 
  7  | test.describe('Support Workflow', () => {
  8  |   let tenantId: string
  9  |   let testConversationId: string
  10 |   let supportUserId: string
  11 |   let clientUserId: string
  12 | 
  13 |   test.beforeAll(async () => {
  14 |     const runId = process.env.TEST_RUN_ID
  15 |     if (!runId) throw new Error('TEST_RUN_ID missing')
  16 | 
  17 |     const client = await prisma.tenant.findFirst({ where: { kind: 'CLIENT' } })
  18 |     if (!client) throw new Error('Client tenant needed')
  19 |     tenantId = client.id
  20 | 
  21 |     const supportUser = await prisma.user.findFirst({ where: { email: `support_${runId}@demo.zooma.local` } })
> 22 |     if (!supportUser) throw new Error('Support user needed')
     |                             ^ Error: Support user needed
  23 |     supportUserId = supportUser.id
  24 |     
  25 |     // We need a client user
  26 |     let clientUser = await prisma.user.findFirst({ where: { email: `client_support_${runId}@test.local` } })
  27 |     if (!clientUser) {
  28 |         clientUser = await prisma.user.create({ data: { email: `client_support_${runId}@test.local`, name: 'Client Support Tester' } })
  29 |     }
  30 |     clientUserId = clientUser.id
  31 | 
  32 |     // In Phase 6B, tickets are replaced by conversations
  33 |     const conversation = await prisma.conversation.create({
  34 |       data: {
  35 |         tenantId,
  36 |         subject: 'E2E Test Support Conversation',
  37 |         status: 'OPEN',
  38 |         priority: 'NORMAL'
  39 |       }
  40 |     })
  41 |     testConversationId = conversation.id
  42 |   })
  43 | 
  44 |   test.afterAll(async () => {
  45 |     await prisma.conversationMessage.deleteMany({ where: { conversationId: testConversationId } })
  46 |     await prisma.conversation.deleteMany({ where: { id: testConversationId } })
  47 |     const runId = process.env.TEST_RUN_ID
  48 |     if (runId) {
  49 |       await prisma.user.deleteMany({ where: { email: `client_support_${runId}@test.local` } })
  50 |     }
  51 |     await prisma.$disconnect()
  52 |   })
  53 | 
  54 |   test('Support workflow isolates internal notes from clients', async () => {
  55 |     const service = new ConversationService(prisma)
  56 |     
  57 |     // 2. Support user creates an internal note
  58 |     await service.addMessage({
  59 |       conversationId: testConversationId,
  60 |       authorUserId: supportUserId,
  61 |       authorTenantId: tenantId,
  62 |       authorType: 'STAFF',
  63 |       visibility: 'INTERNAL',
  64 |       body: 'This is an internal note',
  65 |       idempotencyKey: 'test-internal-note-1'
  66 |     })
  67 | 
  68 |     // 3. Client views the conversation messages
  69 |     // To simulate client view, we just query messages visible to client
  70 |     const clientHistory = await prisma.conversationMessage.findMany({
  71 |       where: {
  72 |         conversationId: testConversationId,
  73 |         visibility: 'CLIENT_VISIBLE'
  74 |       }
  75 |     })
  76 |     
  77 |     // 4. Client never sees the internal note
  78 |     const hasInternal = clientHistory.some(m => m.sanitizedBody.includes('internal note'))
  79 |     expect(hasInternal).toBe(false)
  80 |   })
  81 | })
  82 | 
```