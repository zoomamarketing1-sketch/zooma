import { PrismaClient, Conversation, Prisma } from '@prisma/client'
import type { ConversationMessage } from '@prisma/client'

export class ConversationService {
  constructor(private prisma: PrismaClient) {}

  async createConversation(params: {
    tenantId: string;
    subject: string;
    createdByUserId: string;
    channel?: string;
    initialMessage?: string;
    idempotencyKey?: string;
  }): Promise<Conversation> {
    const channel = params.channel || 'PORTAL'

    return this.prisma.$transaction(async (tx) => {
      const conv = await tx.conversation.create({
        data: {
          tenantId: params.tenantId,
          subject: params.subject,
          createdByUserId: params.createdByUserId,
          channel,
          status: 'OPEN',
          lastMessageAt: params.initialMessage ? new Date() : null,
          lastClientMessageAt: params.initialMessage ? new Date() : null,
        }
      })

      if (params.initialMessage && params.idempotencyKey) {
        const msg = await tx.conversationMessage.create({
          data: {
            conversationId: conv.id,
            authorUserId: params.createdByUserId,
            authorTenantId: params.tenantId,
            authorType: 'CLIENT',
            visibility: 'CLIENT_VISIBLE',
            messageType: 'TEXT',
            sanitizedBody: params.initialMessage,
            idempotencyKey: params.idempotencyKey
          }
        })

        await tx.outboxEvent.create({
          data: {
            eventType: 'conversation.message.created',
            aggregateId: msg.id,
            conversationId: conv.id,
            payload: { messageId: msg.id, body: msg.sanitizedBody, authorUserId: msg.authorUserId }
          }
        })
      }

      return conv
    })
  }

  async addMessage(params: {
    conversationId: string;
    authorUserId: string;
    authorTenantId: string;
    authorType: string;
    visibility: string;
    body: string;
    idempotencyKey: string;
  }): Promise<{ message: ConversationMessage; outboxEventId: string }> {
    return this.prisma.$transaction(async (tx) => {
      // 1. Authorize - skipping complex authorization here for the demo, assume caller validated.
      
      const conv = await tx.conversation.findUnique({ where: { id: params.conversationId } })
      if (!conv) throw new Error('Conversation not found')

      // 4. Enforce idempotency
      const existingMsg = await tx.conversationMessage.findUnique({
        where: {
          conversationId_authorUserId_idempotencyKey: {
            conversationId: params.conversationId,
            authorUserId: params.authorUserId,
            idempotencyKey: params.idempotencyKey
          }
        }
      })

      if (existingMsg) {
        // Find existing outbox event for it
        const existingOutbox = await tx.outboxEvent.findFirst({
          where: { aggregateId: existingMsg.id, eventType: 'conversation.message.created' }
        })
        return { message: existingMsg, outboxEventId: existingOutbox?.id || '' }
      }

      // 5. Persist message
      const msg = await tx.conversationMessage.create({
        data: {
          conversationId: params.conversationId,
          authorUserId: params.authorUserId,
          authorTenantId: params.authorTenantId,
          authorType: params.authorType,
          visibility: params.visibility,
          sanitizedBody: params.body,
          idempotencyKey: params.idempotencyKey
        }
      })

      // 6. Update conversation state and timestamps
      const now = new Date()
      const updateData: Prisma.ConversationUpdateInput = { lastMessageAt: now }
      if (params.authorType === 'CLIENT') {
        updateData.lastClientMessageAt = now
        // updateData.status = 'WAITING_FOR_STAFF' // policy implementation
      } else {
        updateData.lastStaffMessageAt = now
      }

      await tx.conversation.update({
        where: { id: params.conversationId },
        data: updateData
      })

      // 7. Create outbox event
      const outbox = await tx.outboxEvent.create({
        data: {
          eventType: 'conversation.message.created',
          aggregateId: msg.id,
          conversationId: params.conversationId,
          payload: { messageId: msg.id, body: msg.sanitizedBody, authorUserId: msg.authorUserId, visibility: msg.visibility }
        }
      })

      return { message: msg, outboxEventId: outbox.id }
    })
  }
}
