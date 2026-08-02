import { NextResponse } from 'next/server'
import { OutboxProcessor } from '@/modules/notifications/application/outbox-processor'

export async function GET(request: Request) {
  try {
    const processor = new OutboxProcessor()
    await processor.processPendingEvents(50)
    
    return NextResponse.json({ success: true })
  } catch (error: unknown) {
    console.error('CRON_OUTBOX_ERROR', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
