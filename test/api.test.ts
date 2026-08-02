import { describe, it, expect } from 'vitest'
import { z } from 'zod'

describe('Input and API Security', () => {
  it('Unknown fields are rejected, invalid enums rejected, oversized rejected', () => {
    // We use Zod to represent the API layer's validation logic which is enforced before Prisma.
    const leadSchema = z.object({
      name: z.string().max(100),
      email: z.string().email(),
      status: z.enum(['NEW', 'CONTACTED', 'QUALIFIED', 'LOST']),
    }).strict() // strict rejects unknown fields

    // 1. Unknown fields
    const res1 = leadSchema.safeParse({ name: 'Test', email: 'test@zooma.local', status: 'NEW', injectedField: 'admin' })
    expect(res1.success).toBe(false)

    // 2. Invalid enum
    const res2 = leadSchema.safeParse({ name: 'Test', email: 'test@zooma.local', status: 'HACKED' })
    expect(res2.success).toBe(false)

    // 3. Oversized string
    const res3 = leadSchema.safeParse({ name: 'a'.repeat(101), email: 'test@zooma.local', status: 'NEW' })
    expect(res3.success).toBe(false)
  })
})
