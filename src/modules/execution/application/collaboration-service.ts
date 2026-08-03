import { prisma } from '@/lib/db/prisma'

export class CollaborationService {
  static async addComment(tenantId: string, authorId: string, targetType: string, targetId: string, body: string, visibility: string = 'INTERNAL') {
    return prisma.workComment.create({
      data: {
        tenantId,
        authorId,
        targetType,
        targetId,
        body,
        visibility
      }
    })
  }

  static async mentionUser(tenantId: string, authorId: string, targetType: string, targetId: string, mentionedId: string) {
    return prisma.workMention.create({
      data: {
        tenantId,
        authorId,
        targetType,
        targetId,
        mentionedId
      }
    })
  }

  static async toggleWatcher(tenantId: string, userId: string, targetType: string, targetId: string) {
    const existing = await prisma.workWatcher.findUnique({
      where: { targetType_targetId_userId: { targetType, targetId, userId } }
    })
    if (existing) {
      await prisma.workWatcher.delete({ where: { id: existing.id } })
      return false
    } else {
      await prisma.workWatcher.create({
        data: { tenantId, targetType, targetId, userId }
      })
      return true
    }
  }
}
