import { describe, it, expect, beforeEach, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { POST } from '@/app/api/webhooks/resend/route'

vi.mock('@/lib/db/prisma', () => ({
  prisma: {
    systemSetting: {
      findUnique: vi.fn(),
      create: vi.fn()
    }
  }
}))

describe('Resend Webhook Handler', () => {
  beforeEach(() => {
    process.env.RESEND_WEBHOOK_SECRET = 'whsec_testsecret1234567890'
  })

  it('rejects request with missing svix signature headers with 401', async () => {
    const req = new NextRequest('http://localhost/api/webhooks/resend', {
      method: 'POST',
      body: JSON.stringify({ type: 'email.delivered', id: 'evt_123' })
    })

    const res = await POST(req)
    expect(res.status).toBe(401)
    const json = await res.json()
    expect(json.error).toContain('Missing svix signature headers')
  })

  it('rejects request with invalid signature with 401', async () => {
    const req = new NextRequest('http://localhost/api/webhooks/resend', {
      method: 'POST',
      headers: {
        'svix-id': 'msg_123',
        'svix-timestamp': `${Math.floor(Date.now() / 1000)}`,
        'svix-signature': 'v1,invalidsignature'
      },
      body: JSON.stringify({ type: 'email.delivered', id: 'evt_123' })
    })

    const res = await POST(req)
    expect(res.status).toBe(401)
    const json = await res.json()
    expect(json.error).toBe('Invalid signature')
  })

  it('rejects request with timestamp outside replay window with 401', async () => {
    const oldTimestamp = Math.floor(Date.now() / 1000) - 600 // 10 minutes ago
    const req = new NextRequest('http://localhost/api/webhooks/resend', {
      method: 'POST',
      headers: {
        'svix-id': 'msg_123',
        'svix-timestamp': `${oldTimestamp}`,
        'svix-signature': 'v1,some_sig'
      },
      body: JSON.stringify({ type: 'email.delivered' })
    })

    const res = await POST(req)
    expect(res.status).toBe(401)
    const json = await res.json()
    expect(json.error).toContain('replay window')
  })
})
