import { NextRequest, NextResponse } from 'next/server'
import { validateSession } from '@/modules/auth/infrastructure/session'
import { listNotifications, getUnreadCount } from '@/modules/notifications/application/notification-service'

export async function GET(request: NextRequest) {
  const sessionData = await validateSession()
  if (!sessionData) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const unreadOnly = searchParams.get('unreadOnly') === 'true'
  const category = searchParams.get('category') as any
  const page = parseInt(searchParams.get('page') || '1', 10)
  const pageSize = parseInt(searchParams.get('pageSize') || '20', 10)

  try {
    const result = await listNotifications(sessionData.user.id, {
      unreadOnly,
      category,
      page,
      pageSize,
    })
    const unreadCount = await getUnreadCount(sessionData.user.id)
    return NextResponse.json({ ...result, unreadCount })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
