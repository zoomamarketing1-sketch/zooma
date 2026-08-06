import { NextRequest, NextResponse } from 'next/server'
import { validateSession } from '@/modules/auth/infrastructure/session'
import { markAllRead } from '@/modules/notifications/application/notification-service'

export async function POST(_request: NextRequest) {
  const sessionData = await validateSession()
  if (!sessionData) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    await markAllRead(sessionData.user.id)
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
