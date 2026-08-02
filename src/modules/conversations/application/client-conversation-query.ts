import { PrismaClient } from '@prisma/client'

export type ClientMessageDto = {
  id: string;
  authorLabel: string;
  isStaff: boolean;
  body: string;
  createdAt: Date;
}

export class ClientConversationQuery {
  constructor(private prisma: PrismaClient) {}

  async getClientMessages(conversationId: string, clientId: string): Promise<ClientMessageDto[]> {
    // 1. Authorize: Ensure client is a participant
    const participant = await this.prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId: clientId } }
    })
    
    if (!participant) {
      throw new Error('Not authorized to view this conversation')
    }

    // 2. Query messages with server-side visibility filter
    const messages = await this.prisma.conversationMessage.findMany({
      where: {
        conversationId,
        visibility: 'CLIENT_VISIBLE'
      },
      orderBy: { createdAt: 'asc' },
      include: {
        // We do NOT include the author User relation in the DTO, we just use the data safely
      }
    })

    // 3. Map to strictly safe DTO (no staff id, name, or email exposed)
    return messages.map(msg => {
      const isStaff = msg.authorType === 'STAFF'
      
      return {
        id: msg.id,
        authorLabel: isStaff ? 'فريق زوما' : 'You', // derived server-side
        isStaff,
        body: msg.sanitizedBody,
        createdAt: msg.createdAt,
      }
    })
  }
}
