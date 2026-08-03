import { Redis } from '@upstash/redis'
import { Ratelimit } from '@upstash/ratelimit'
import crypto from 'crypto'

export type RateLimitContext = {
  key: string // e.g., IP address, UserId, TenantId, Email
  limit: number
  windowMs: number
}

export interface RateLimiter {
  check(context: RateLimitContext): Promise<{
    allowed: boolean
    remaining: number
    resetTime: Date
  }>
}

// Memory fallback for tests and development only
export class InMemoryRateLimiter implements RateLimiter {
  private hits = new Map<string, { count: number; resetTime: number }>()

  async check(context: RateLimitContext) {
    const now = Date.now()
    const record = this.hits.get(context.key)

    if (!record || record.resetTime < now) {
      this.hits.set(context.key, { count: 1, resetTime: now + context.windowMs })
      return { allowed: true, remaining: context.limit - 1, resetTime: new Date(now + context.windowMs) }
    }

    if (record.count >= context.limit) {
      return { allowed: false, remaining: 0, resetTime: new Date(record.resetTime) }
    }

    record.count += 1
    return { allowed: true, remaining: context.limit - record.count, resetTime: new Date(record.resetTime) }
  }
}

export class UpstashRateLimiter implements RateLimiter {
  private _redis: Redis | null = null
  private pepper: string

  constructor() {
    this.pepper = process.env.RATE_LIMIT_KEY_PEPPER || 'default_insecure_pepper'
  }

  private get redis(): Redis {
    if (!this._redis) {
      if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN || process.env.UPSTASH_REDIS_REST_URL === 'REPLACE_WITH_UPSTASH_REST_URL') {
        throw new Error('PRODUCTION_CONFIGURATION_ERROR: UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are required and must be valid.')
      }
      this._redis = new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN,
      })
    }
    return this._redis
  }

  private hashKey(key: string): string {
    return crypto.createHmac('sha256', this.pepper).update(key).digest('hex')
  }

  async check(context: RateLimitContext) {
    // We use a new Ratelimit instance per window config
    // Note: windowMs needs to be translated to a format Upstash understands, e.g. "10 s"
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const windowString = `${Math.ceil(context.windowMs / 1000)} s` as any
    const ratelimit = new Ratelimit({
      redis: this.redis,
      limiter: Ratelimit.slidingWindow(context.limit, windowString),
      analytics: false,
    })

    const hashedKey = this.hashKey(context.key)
    
    try {
      const { success, limit: _limit, remaining, reset } = await ratelimit.limit(hashedKey)
      return {
        allowed: success,
        remaining,
        resetTime: new Date(reset),
      }
    } catch (e) {
      // Fail CLOSED for sensitive operations. The upstream caller will handle the rejection.
      console.error('[RateLimit Error] Provider failed:', e)
      throw new Error('RATE_LIMIT_PROVIDER_ERROR: Unable to verify rate limit.')
    }
  }
}

export function createRateLimiter(): RateLimiter {
  const env = process.env.APP_ENV || process.env.NODE_ENV
  const provider = process.env.RATE_LIMIT_PROVIDER

  if (env === 'production' || env === 'preview') {
    if (provider !== 'upstash') {
      throw new Error(`PRODUCTION_CONFIGURATION_ERROR: RATE_LIMIT_PROVIDER must be "upstash" in ${env}.`)
    }
    return new UpstashRateLimiter()
  }

  if (process.env.USE_IN_MEMORY_RATE_LIMITER === 'true' || env === 'test' || env === 'development') {
    return new InMemoryRateLimiter()
  }

  throw new Error('CONFIGURATION_ERROR: No valid rate limiter could be configured.')
}

let instance: RateLimiter | null = null

export const rateLimiter: RateLimiter = {
  async check(context: RateLimitContext) {
    if (!instance) {
      instance = createRateLimiter()
    }
    return instance.check(context)
  }
}
