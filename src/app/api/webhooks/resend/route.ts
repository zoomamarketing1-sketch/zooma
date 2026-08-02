import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { prisma } from '@/lib/db/prisma'

export async function POST(req: NextRequest) {
  const WEBHOOK_SECRET = process.env.RESEND_WEBHOOK_SECRET
  if (!WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 })
  }

  try {
    const rawBody = await req.text()

    const svixId = req.headers.get('svix-id')
    const svixTimestamp = req.headers.get('svix-timestamp')
    const svixSignature = req.headers.get('svix-signature')

    if (!svixId || !svixTimestamp || !svixSignature) {
      return NextResponse.json({ error: 'Missing svix signature headers' }, { status: 401 })
    }

    // Replay window enforcement (5 minutes = 300 seconds)
    const timestampSec = parseInt(svixTimestamp, 10)
    const nowSec = Math.floor(Date.now() / 1000)
    if (isNaN(timestampSec) || Math.abs(nowSec - timestampSec) > 300) {
      return NextResponse.json({ error: 'Webhook timestamp outside replay window' }, { status: 401 })
    }

    // Signature verification (HMAC SHA256)
    const signedContent = `${svixId}.${svixTimestamp}.${rawBody}`
    const secretPart = WEBHOOK_SECRET.includes('_') ? WEBHOOK_SECRET.split('_')[1] : WEBHOOK_SECRET
    const secretBytes = Buffer.from(secretPart, 'base64')
    const expectedSignature = crypto
      .createHmac('sha256', secretBytes)
      .update(signedContent)
      .digest('base64')

    const passedSignatures = svixSignature.split(' ').map(s => s.replace(/^v\d+=/, ''))

    const isValid = passedSignatures.some(sig => {
      try {
        return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSignature))
      } catch {
        return false
      }
    })

    if (!isValid) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    // Idempotency check via event ID
    const event = JSON.parse(rawBody)
    const eventId = svixId || event.id

    const existing = await prisma.systemSetting.findUnique({
      where: { key: `webhook_event_${eventId}` }
    })

    if (existing) {
      return NextResponse.json({ success: true, duplicate: true })
    }

    // Process valid event types
    const type = event.type
    if (['email.delivered', 'email.bounced', 'email.complained'].includes(type)) {
      await prisma.systemSetting.create({
        data: {
          key: `webhook_event_${eventId}`,
          value: JSON.stringify({
            type,
            email_id: event.data?.email_id,
            timestamp: new Date().toISOString()
          })
        }
      })
    }

    return NextResponse.json({ success: true })
  } catch (err: unknown) {
    // Never log raw secrets or headers
    console.error('[Resend Webhook Error] Processing failure:', (err as Error).message)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}
