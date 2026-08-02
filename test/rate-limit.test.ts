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
    
    // Use dynamic import so it re-evaluates module-level setup
    await expect(import('@/lib/security/rate-limit')).rejects.toThrow(/PRODUCTION_CONFIGURATION_ERROR/)
  })

  it('Production initializes UpstashRateLimiter if RATE_LIMIT_PROVIDER is present', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('APP_ENV', 'production')
    vi.stubEnv('RATE_LIMIT_PROVIDER', 'upstash')
    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://fake.upstash')
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'fake_token')
    
    const { rateLimiter } = await import('@/lib/security/rate-limit')
    
    expect(rateLimiter.constructor.name).toBe('UpstashRateLimiter')
  })

  it('Development initializes InMemoryRateLimiter', async () => {
    vi.stubEnv('NODE_ENV', 'development')
    
    const { rateLimiter } = await import('@/lib/security/rate-limit')
    
    expect(rateLimiter.constructor.name).toBe('InMemoryRateLimiter')
  })

  it('Test initializes InMemoryRateLimiter', async () => {
    vi.stubEnv('NODE_ENV', 'test')
    
    const { rateLimiter } = await import('@/lib/security/rate-limit')
    
    expect(rateLimiter.constructor.name).toBe('InMemoryRateLimiter')
  })

  it('Runtime failure of Redis fails closed', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('RATE_LIMIT_PROVIDER', 'upstash')
    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://fake-redis.upstash.io')
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'fake-token')
    
    const { UpstashRateLimiter } = await import('@/lib/security/rate-limit')
    const limiter = new UpstashRateLimiter()
    
    // Simulate redis outage by mutating internal state to a broken client
    // @ts-expect-error: Accessing private field for testing
    limiter.redis = null 
    
    await expect(limiter.check({
      key: 'test_key',
      limit: 10,
      windowMs: 60000
    })).rejects.toThrow('RATE_LIMIT_PROVIDER_ERROR')
  })
})
