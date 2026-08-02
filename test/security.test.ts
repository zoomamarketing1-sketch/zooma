import { describe, it, expect } from 'vitest'
import { InMemoryRateLimiter } from '../src/lib/security/rate-limit'

describe('Security & Route Protection', () => {
  it('should enforce rate limits correctly', async () => {
    const rateLimiter = new InMemoryRateLimiter()
    const context = { key: 'test-ip', limit: 3, windowMs: 1000 }
    
    let res = await rateLimiter.check(context)
    expect(res.allowed).toBe(true)
    
    res = await rateLimiter.check(context)
    expect(res.allowed).toBe(true)
    
    res = await rateLimiter.check(context)
    expect(res.allowed).toBe(true)
    
    res = await rateLimiter.check(context)
    expect(res.allowed).toBe(false) // 4th attempt should be blocked
  })
})
