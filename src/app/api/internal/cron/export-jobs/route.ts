import { NextResponse } from 'next/server'
import { ExportWorker } from '@/modules/exports/application/export-worker'

export async function GET(request: Request) {
  try {
    const worker = new ExportWorker()
    await worker.processPendingJobs(10) // process up to 10 exports per run
    
    return NextResponse.json({ success: true })
  } catch (error: unknown) {
    console.error('CRON_EXPORTS_ERROR', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
