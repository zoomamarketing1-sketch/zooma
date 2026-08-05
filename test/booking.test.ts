import { describe, it, expect, vi, beforeEach } from 'vitest'
import { submitBooking } from '@/app/(public)/book/actions'
import { prisma } from '@/lib/db/prisma'

vi.mock('next/headers', () => ({
  headers: vi.fn().mockResolvedValue(new Map([['x-forwarded-for', '127.0.0.1']]))
}))

describe('Booking Form Logic', () => {
  beforeEach(async () => {
    await prisma.lead.deleteMany({})
    await prisma.auditEvent.deleteMany({ where: { eventType: 'LEAD_CREATED' } })
    await prisma.publicSubmissionIdempotency.deleteMany({})
    const tenant = await prisma.tenant.findFirst({ where: { kind: 'INTERNAL' } })
    if (tenant) {
      process.env.ZOOMA_INTERNAL_TENANT_ID = tenant.id
    }
  })

  it('Valid submission persists a real Lead and Audit Event', async () => {
    const formData = new FormData()
    formData.append('name', 'John Doe')
    formData.append('businessName', 'Acme Corp')
    formData.append('phone', '0501234567')
    formData.append('email', 'john@acme.com')
    formData.append('category', 'الخدمات المتكاملة (Design + Tech + Marketing)')
    formData.append('challenge', 'We need a complete digital transformation.')
    formData.append('_website_url', '') // Honeypot empty

    const state = await submitBooking({ success: false, message: '' }, formData)

    expect(state.success).toBe(true)

    const leads = await prisma.lead.findMany()
    expect(leads.length).toBe(1)
    expect(leads[0].email).toBe('john@acme.com')

    const audits = await prisma.auditEvent.findMany({ where: { eventType: 'LEAD_CREATED' } })
    expect(audits.length).toBe(1)
  })

  it('Filled honeypot rejects silently without creating a lead', async () => {
    const formData = new FormData()
    formData.append('name', 'Bot Doe')
    formData.append('businessName', 'Acme Corp')
    formData.append('phone', '0501234567')
    formData.append('email', 'bot@acme.com')
    formData.append('_website_url', 'http://spam.com') // Filled Honeypot

    const state = await submitBooking({ success: false, message: '' }, formData)
    
    expect(state.success).toBe(false)
    expect(state.message).toContain('حدث خطأ غير متوقع') // Silent rejection message
    
    const leads = await prisma.lead.findMany()
    expect(leads.length).toBe(0)
  })

  it('Invalid email fails validation', async () => {
    const formData = new FormData()
    formData.append('name', 'John Doe')
    formData.append('businessName', 'Acme Corp')
    formData.append('phone', '0501234567')
    formData.append('email', 'invalid-email') // Invalid

    const state = await submitBooking({ success: false, message: '' }, formData)
    
    expect(state.success).toBe(false)
    expect(state.errors?.email).toBeDefined()
  })
})
