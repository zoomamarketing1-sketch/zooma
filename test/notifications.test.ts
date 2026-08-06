import { describe, it, expect, beforeAll } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import {
  createNotification,
  markRead,
  markAllRead,
  getUnreadCount,
  listNotifications
} from '@/modules/notifications/application/notification-service'

describe('Notifications Service Integration Tests', () => {
  let userId: string
  let tenantId: string

  beforeAll(async () => {
    // Resolve/create tenant
    const tenant = await prisma.tenant.create({
      data: {
        name: `اختبار الإشعارات - ${Date.now()}`,
        slug: `notif-test-${Date.now()}`,
        kind: 'INTERNAL',
      },
    })
    tenantId = tenant.id

    // Resolve/create user
    const user = await prisma.user.create({
      data: { email: `notif_user_${Date.now()}@zooma.local`, name: 'Notif Test User' },
    })
    userId = user.id
  })

  it('should create notification, handle deduplication, count and list them', async () => {
    // 1. Create a notification
    const n1 = await createNotification({
      userId,
      tenantId,
      type: 'test.event',
      category: 'GENERAL',
      title: 'مهمة جديدة',
      body: 'تفاصيل المهمة الأولى',
      dedupeKey: `dedupe-key-1-${Date.now()}`
    })

    expect(n1).toBeDefined()
    expect(n1.id).toBeDefined()
    expect(n1.readAt).toBeNull()

    // 2. Create duplicate notification with same dedupeKey
    const n2 = await createNotification({
      userId,
      tenantId,
      type: 'test.event',
      category: 'GENERAL',
      title: 'مهمة جديدة مكررة',
      body: 'تفاصيل المهمة الأولى المكررة',
      dedupeKey: n1.dedupeKey
    })

    // Should return the original notification
    expect(n2.id).toBe(n1.id)

    // 3. Count unread
    let unreadCount = await getUnreadCount(userId)
    expect(unreadCount).toBe(1)

    // 4. List notifications
    const list = await listNotifications(userId)
    expect(list.total).toBe(1)
    expect(list.notifications[0].id).toBe(n1.id)

    // 5. Mark read
    await markRead(userId, n1.id)
    unreadCount = await getUnreadCount(userId)
    expect(unreadCount).toBe(0)

    // 6. Mark all read
    await createNotification({
      userId,
      tenantId,
      type: 'test.event.2',
      category: 'GENERAL',
      title: 'مهمة ثانية',
      body: 'تفاصيل المهمة الثانية'
    })
    unreadCount = await getUnreadCount(userId)
    expect(unreadCount).toBe(1)

    await markAllRead(userId)
    unreadCount = await getUnreadCount(userId)
    expect(unreadCount).toBe(0)
  })
})
