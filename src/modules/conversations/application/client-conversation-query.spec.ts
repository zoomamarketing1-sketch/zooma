import { PrismaClient } from '@prisma/client'
import { ClientConversationQuery } from './client-conversation-query'
import { ConversationService } from './conversation-service'

const prisma = new PrismaClient()
const queryService = new ClientConversationQuery(prisma)
const writeService = new ConversationService(prisma)

describe('ClientConversationQuery Privacy and Security', () => {
  let tenantId: string;
  let clientId: string;
  let staffId: string;
  let convId: string;

  beforeAll(async () => {
    const tenant = await prisma.tenant.create({
      data: { name: 'Query Tenant', slug: 'query-tenant-' + Date.now(), kind: 'CLIENT' }
    })
    tenantId = tenant.id

    const client = await prisma.user.create({
      data: { email: 'client-query-' + Date.now() + '@example.com', name: 'Bob Client' }
    })
    clientId = client.id

    const staff = await prisma.user.create({
      data: { email: 'staff-query-' + Date.now() + '@zooma.com', name: 'Alice Staff' }
    })
    staffId = staff.id

    const conv = await writeService.createConversation({
      tenantId,
      subject: 'Security test',
      createdByUserId: clientId
    })
    convId = conv.id

    // Add participant explicitly
    await prisma.conversationParticipant.create({
      data: { conversationId: convId, userId: clientId }
    })

    // Staff replies with public message
    await writeService.addMessage({
      conversationId: convId,
      authorUserId: staffId,
      authorTenantId: tenantId,
      authorType: 'STAFF',
      visibility: 'CLIENT_VISIBLE',
      body: 'Public reply from staff',
      idempotencyKey: 'msg-pub-' + Date.now()
    })

    // Staff replies with internal note
    await writeService.addMessage({
      conversationId: convId,
      authorUserId: staffId,
      authorTenantId: tenantId,
      authorType: 'STAFF',
      visibility: 'INTERNAL_ONLY',
      body: 'Secret internal note about Bob',
      idempotencyKey: 'msg-sec-' + Date.now()
    })
  })

  afterAll(async () => {
    await prisma.$disconnect()
  })

  it('proves client payload excludes internal messages', async () => {
    const messages = await queryService.getClientMessages(convId, clientId)
    
    // Total messages inserted = 2, but client should only see 1
    expect(messages).toHaveLength(1)
    expect(messages[0].body).toBe('Public reply from staff')
    
    const hasSecret = messages.some(m => m.body.includes('Secret'))
    expect(hasSecret).toBe(false)
  })

  it('proves client payload contains no staff identity fields', async () => {
    const messages = await queryService.getClientMessages(convId, clientId)
    const staffMsg = messages[0]
    
    // Explicitly check for absence of actual identity fields in the typed DTO
    // @ts-expect-error -- field intentionally absent from ClientMessageDto
    expect(staffMsg.authorUserId).toBeUndefined()
    // @ts-expect-error -- field intentionally absent from ClientMessageDto
    expect(staffMsg.authorTenantId).toBeUndefined()
    // @ts-expect-error -- field intentionally absent from ClientMessageDto
    expect(staffMsg.name).toBeUndefined()
    // @ts-expect-error -- field intentionally absent from ClientMessageDto
    expect(staffMsg.email).toBeUndefined()

    expect(staffMsg.isStaff).toBe(true)
    expect(staffMsg.authorLabel).toBe('فريق زوما') // Hardcoded Arabic label for privacy
  })
})
