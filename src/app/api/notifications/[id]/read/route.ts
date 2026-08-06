import { NextRequest, NextResponse } from 'next/server'
import { validateSession } from '@/modules/auth/infrastructure/session'
import { markRead } from '@/modules/notifications/application/notification-service'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const sessionData = await validateSession()
  if (!sessionData) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { id } = await params
    await markRead(sessionData.user.id, id)
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
