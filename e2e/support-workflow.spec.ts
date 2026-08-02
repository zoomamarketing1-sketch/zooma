import { test, expect } from '@playwright/test'
import { PrismaClient } from '@prisma/client'
import { ConversationService } from '../src/modules/conversations/application/conversation-service'

const prisma = new PrismaClient()

test.describe('Support Workflow', () => {
  let tenantId: string
  let testConversationId: string
  let supportUserId: string
  let clientUserId: string

  test.beforeAll(async () => {
    const runId = process.env.TEST_RUN_ID
    if (!runId) throw new Error('TEST_RUN_ID missing')

    const client = await prisma.tenant.findFirst({ where: { kind: 'CLIENT' } })
    if (!client) throw new Error('Client tenant needed')
    tenantId = client.id

    const supportUser = await prisma.user.findFirst({ where: { email: `support_${runId}@demo.zooma.local` } })
    if (!supportUser) throw new Error('Support user needed')
    supportUserId = supportUser.id
    
    // We need a client user
    let clientUser = await prisma.user.findFirst({ where: { email: `client_support_${runId}@test.local` } })
    if (!clientUser) {
        clientUser = await prisma.user.create({ data: { email: `client_support_${runId}@test.local`, name: 'Client Support Tester' } })
    }
    clientUserId = clientUser.id

    // In Phase 6B, tickets are replaced by conversations
    const conversation = await prisma.conversation.create({
      data: {
        tenantId,
        subject: 'E2E Test Support Conversation',
        status: 'OPEN',
        priority: 'NORMAL'
      }
    })
    testConversationId = conversation.id
  })

  test.afterAll(async () => {
    await prisma.conversationMessage.deleteMany({ where: { conversationId: testConversationId } })
    await prisma.conversation.deleteMany({ where: { id: testConversationId } })
    const runId = process.env.TEST_RUN_ID
    if (runId) {
      await prisma.user.deleteMany({ where: { email: `client_support_${runId}@test.local` } })
    }
    await prisma.$disconnect()
  })

  test('Support workflow isolates internal notes from clients', async () => {
    const service = new ConversationService(prisma)
    
    // 2. Support user creates an internal note
    await service.addMessage({
      conversationId: testConversationId,
      authorUserId: supportUserId,
      authorTenantId: tenantId,
      authorType: 'STAFF',
      visibility: 'INTERNAL',
      body: 'This is an internal note',
      idempotencyKey: 'test-internal-note-1'
    })

    // 3. Client views the conversation messages
    // To simulate client view, we just query messages visible to client
    const clientHistory = await prisma.conversationMessage.findMany({
      where: {
        conversationId: testConversationId,
        visibility: 'CLIENT_VISIBLE'
      }
    })
    
    // 4. Client never sees the internal note
    const hasInternal = clientHistory.some(m => m.sanitizedBody.includes('internal note'))
    expect(hasInternal).toBe(false)
  })
})
