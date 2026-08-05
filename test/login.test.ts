import { describe, it, expect, vi, beforeEach } from 'vitest'
import { requestMagicLink } from '@/app/(auth)/login/actions'
import { prisma } from '@/lib/db/prisma'

vi.mock('next/headers', () => ({
  headers: vi.fn().mockResolvedValue(new Map([['x-forwarded-for', '127.0.0.1']]))
}))

describe('Login Action Logic', () => {
  beforeEach(async () => {
    await prisma.magicLinkToken.deleteMany({})
    await prisma.auditEvent.deleteMany({})
    await prisma.user.deleteMany({})
  })

  it('Existing user request generates magic link and generic response', async () => {
    const user = await prisma.user.create({
      data: { email: 'test@zooma.local', name: 'Test User' }
    })

    const formData = new FormData()
    formData.append('email', 'test@zooma.local')

    const state = await requestMagicLink({ success: false, message: '' }, formData)

    expect(state.success).toBe(true)
    expect(state.message).toContain('إذا كان هذا البريد مسجلاً، ستصلك تعليمات الدخول خلال دقيقة.') // Generic

    const tokens = await prisma.magicLinkToken.findMany({ where: { userId: user.id } })
    expect(tokens.length).toBe(1)
  })

  it('Unknown user returns same generic response but creates no token', async () => {
    const formData = new FormData()
    formData.append('email', 'unknown@zooma.local')

    const state = await requestMagicLink({ success: false, message: '' }, formData)

    expect(state.success).toBe(true)
    expect(state.message).toContain('إذا كان هذا البريد مسجلاً، ستصلك تعليمات الدخول خلال دقيقة.') // Generic

    const tokens = await prisma.magicLinkToken.findMany()
    expect(tokens.length).toBe(0)
  })

  it('Invalid email fails early', async () => {
    const formData = new FormData()
    formData.append('email', 'invalid-email')

    const state = await requestMagicLink({ success: false, message: '' }, formData)

    expect(state.success).toBe(false)
    expect(state.errors?.email).toBeDefined()
  })
})
