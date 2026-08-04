import { Redis } from '@upstash/redis'
import { Ratelimit } from '@upstash/ratelimit'
import crypto from 'crypto'
import { ServerEnv } from '@/lib/env/server-env'

export type RateLimitContext = {
  key: string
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
  private pepper: string | null = null

  constructor() {}

  private get redis(): Redis {
    if (!this._redis) {
      const url = ServerEnv.UPSTASH_REDIS_REST_URL
      const token = ServerEnv.UPSTASH_REDIS_REST_TOKEN
      
      if (!url || !token || url === 'REPLACE_WITH_UPSTASH_REST_URL') {
        throw new Error('RATE_LIMIT_CONFIGURATION_ERROR: UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are required.')
      }
      this._redis = new Redis({ url, token })
    }
    return this._redis
  }

  private hashKey(key: string): string {
    if (!this.pepper) {
      this.pepper = ServerEnv.RATE_LIMIT_KEY_PEPPER || 'default_insecure_pepper'
      if (this.pepper === 'default_insecure_pepper' && (process.env.NODE_ENV === 'production' || process.env.APP_ENV === 'production')) {
        throw new Error('RATE_LIMIT_CONFIGURATION_ERROR: Insecure pepper in production')
      }
    }
    return crypto.createHmac('sha256', this.pepper).update(key).digest('hex')
  }

  async check(context: RateLimitContext) {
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
      throw new Error('RATE_LIMIT_PROVIDER_ERROR: Unable to verify rate limit.')
    }
  }
}

let inMemoryInstance: InMemoryRateLimiter | null = null

export function createRateLimiter(): RateLimiter {
  const env = process.env.APP_ENV || process.env.NODE_ENV
  const provider = ServerEnv.RATE_LIMIT_PROVIDER

  if (env === 'production' || env === 'preview') {
    if (provider !== 'upstash') {
      throw new Error(`RATE_LIMIT_CONFIGURATION_ERROR: RATE_LIMIT_PROVIDER must be "upstash" in ${env}.`)
    }
    return new UpstashRateLimiter()
  }

  if (process.env.USE_IN_MEMORY_RATE_LIMITER === 'true' || env === 'test' || env === 'development') {
    if (!inMemoryInstance) {
      inMemoryInstance = new InMemoryRateLimiter()
    }
    return inMemoryInstance
  }

  throw new Error('RATE_LIMIT_CONFIGURATION_ERROR: No valid rate limiter could be configured.')
}
