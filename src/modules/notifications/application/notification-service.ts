import { prisma } from '@/lib/db/prisma'
import { z } from 'zod'

export const CreateNotificationSchema = z.object({
  userId: z.string(),
  tenantId: z.string().optional().nullable(),
  type: z.string(),
  category: z.enum(['GENERAL', 'CRM', 'TASK', 'BILLING', 'SYSTEM']).default('GENERAL'),
  title: z.string(),
  body: z.string().optional().nullable(),
  actionUrl: z.string().optional().nullable(),
  metadata: z.any().optional(),
  dedupeKey: z.string().optional().nullable(),
})

export type CreateNotificationInput = z.infer<typeof CreateNotificationSchema>

export async function createNotification(input: CreateNotificationInput) {
  const data = CreateNotificationSchema.parse(input)

  if (data.dedupeKey) {
    const existing = await prisma.notification.findUnique({
      where: { dedupeKey: data.dedupeKey }
    })
    if (existing) {
      return existing
    }
  }

  return prisma.notification.create({
    data: {
      userId: data.userId,
      tenantId: data.tenantId,
      type: data.type,
      category: data.category,
      title: data.title,
      body: data.body,
      actionUrl: data.actionUrl,
      metadata: data.metadata ?? undefined,
      dedupeKey: data.dedupeKey,
    }
  })
}

export async function markRead(userId: string, notificationId: string) {
  const notification = await prisma.notification.findFirst({
    where: { id: notificationId, userId }
  })
  if (!notification) {
    throw new Error('Notification not found or unauthorized')
  }

  return prisma.notification.update({
    where: { id: notificationId },
    data: { readAt: new Date() }
  })
}

export async function markAllRead(userId: string) {
  return prisma.notification.updateMany({
    where: { userId, readAt: null },
    data: { readAt: new Date() }
  })
}

export async function getUnreadCount(userId: string): Promise<number> {
  return prisma.notification.count({
    where: { userId, readAt: null }
  })
}

export interface ListNotificationsOptions {
  page?: number
  pageSize?: number
  category?: 'GENERAL' | 'CRM' | 'TASK' | 'BILLING' | 'SYSTEM'
  unreadOnly?: boolean
}

export async function listNotifications(
  userId: string,
  options: ListNotificationsOptions = {}
) {
  const page = options.page ?? 1
  const pageSize = options.pageSize ?? 20
  const where = {
    userId,
    ...(options.category ? { category: options.category } : {}),
    ...(options.unreadOnly ? { readAt: null } : {})
  }

  const [notifications, total] = await Promise.all([
    prisma.notification.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' }
    }),
    prisma.notification.count({ where })
  ])

  return {
    notifications,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize)
  }
}
