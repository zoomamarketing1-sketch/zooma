import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

describe('Rate Limiter Configuration', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('Production throws configuration error if RATE_LIMIT_PROVIDER is not upstash', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('APP_ENV', 'production')
    delete process.env.RATE_LIMIT_PROVIDER
    
    const { createRateLimiter } = await import('@/lib/security/rate-limit')
    expect(() => createRateLimiter()).toThrow('RATE_LIMIT_CONFIGURATION_ERROR')
  })

  it('Production initializes UpstashRateLimiter if RATE_LIMIT_PROVIDER is present', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('APP_ENV', 'production')
    vi.stubEnv('RATE_LIMIT_PROVIDER', 'upstash')
    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://fake.upstash')
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'fake_token')
    
    const { createRateLimiter } = await import('@/lib/security/rate-limit')
    const rateLimiter = createRateLimiter()
    
    expect(rateLimiter.constructor.name).toBe('UpstashRateLimiter')
  })

  it('Development initializes InMemoryRateLimiter', async () => {
    vi.stubEnv('NODE_ENV', 'development')
    vi.stubEnv('APP_ENV', 'development')
    
    const { createRateLimiter } = await import('@/lib/security/rate-limit')
    const rateLimiter = createRateLimiter()
    
    expect(rateLimiter.constructor.name).toBe('InMemoryRateLimiter')
  })

  it('Test initializes InMemoryRateLimiter', async () => {
    vi.stubEnv('NODE_ENV', 'test')
    vi.stubEnv('APP_ENV', 'test')
    
    const { createRateLimiter } = await import('@/lib/security/rate-limit')
    const rateLimiter = createRateLimiter()
    
    expect(rateLimiter.constructor.name).toBe('InMemoryRateLimiter')
  })

  it('Runtime failure of Redis fails closed', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('RATE_LIMIT_PROVIDER', 'upstash')
    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://fake-redis.upstash.io')
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'fake-token')
    vi.stubEnv('RATE_LIMIT_KEY_PEPPER', 'secure-test-pepper')
    
    const { UpstashRateLimiter } = await import('@/lib/security/rate-limit')
    const limiter = new UpstashRateLimiter()
    
    // Simulate redis outage by mutating internal state to a broken client
    // @ts-expect-error: Accessing private field for testing
    limiter._redis = {
      // Dummy broken redis client
      eval: () => Promise.reject(new Error('Redis is down'))
    } as any
    
    await expect(limiter.check({
      key: 'test_key',
      limit: 10,
      windowMs: 60000
    })).rejects.toThrow('RATE_LIMIT_PROVIDER_ERROR')
  })
})
