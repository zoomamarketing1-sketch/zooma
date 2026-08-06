import { prisma } from '@/lib/db/prisma'
import crypto from 'crypto'
import { createRateLimiter } from '@/lib/security/rate-limit'

export type AuthAttemptContext = {
  email: string
  ipAddress: string
  deviceSessionId?: string
  userAgent?: string
  route: string
}

export type AuthAttemptResult = {
  success: boolean
  failureReason?: string
}

function hashValue(val: string): string {
  return crypto.createHash('sha256').update(val).digest('hex')
}

export async function enforceAuthenticationBlock(context: AuthAttemptContext): Promise<void> {
  const emailHash = hashValue(context.email.toLowerCase().trim())
  const ipHash = hashValue(context.ipAddress)
  const now = new Date()

  // Authoritative check against persistent DB blocks
  const activeBlocks = await prisma.securityBlock.findMany({
    where: {
      blockedUntil: { gt: now },
      revokedAt: null,
      OR: [
        { scopeType: 'IP_HASH', scopeDigest: ipHash },
        { scopeType: 'EMAIL_HASH', scopeDigest: emailHash },
        { scopeType: 'IP_AND_EMAIL', scopeDigest: `${ipHash}:${emailHash}` }
      ]
    }
  })

  if (activeBlocks.length > 0) {
    const maxBlockedUntil = new Date(Math.max(...activeBlocks.map(b => b.blockedUntil.getTime())))
    const retryAfterSec = Math.ceil((maxBlockedUntil.getTime() - now.getTime()) / 1000)
    
    const error = new Error('AUTH_TEMPORARY_BLOCK: Too many failed attempts. Please try again later.') as Error & { retryAfter: number }
    // Decorate the error with Retry-After so standard middleware can intercept it
    error.retryAfter = retryAfterSec
    throw error
  }

  // Fast distributed rate check for bursts (10 in 1 minute)
  let rateLimitResult = { allowed: true, remaining: 1, resetTime: new Date() }
  try {
    const rateLimiter = createRateLimiter()
    rateLimitResult = await rateLimiter.check({
      key: `auth_attempt_${context.ipAddress}_${context.route}`,
      limit: 10,
      windowMs: 300000,
    })
  } catch (err: any) {
    const env = process.env.APP_ENV || process.env.NODE_ENV
    if (env === 'production' || env === 'preview') {
      if (err?.message?.includes('RATE_LIMIT_CONFIGURATION_ERROR')) {
        throw new Error('PRODUCTION_CONFIGURATION_ERROR: Rate limiter is not correctly configured.')
      }
      throw new Error('RATE_LIMIT_PROVIDER_ERROR: Rate limiter provider is unavailable.')
    }
    // Graceful fallback
  }

  if (!rateLimitResult.allowed) {
    const blockedUntil = new Date(Date.now() + 15 * 60 * 1000) // 15 min block
    
    // Create the DB block asynchronously or transactionally
    await prisma.$transaction(async (tx) => {
      const block = await tx.securityBlock.create({
        data: {
          scopeType: 'IP_AND_EMAIL',
          scopeDigest: `${ipHash}:${emailHash}`,
          blockType: 'AUTHENTICATION',
          reasonCode: 'AUTH_BURST_FAILURE',
          startedAt: now,
          blockedUntil,
          severity: 'HIGH',
          confidence: 'CONFIRMED'
        }
      })
      
      await tx.securityEvent.create({
        data: {
          eventType: 'LOGIN_RATE_LIMIT_EXCEEDED',
          severity: 'HIGH',
          ipHash,
          deviceSessionId: context.deviceSessionId,
          sanitizedEvidence: { emailHash },
          relatedBlockId: block.id
        }
      })
    })

    const error = new Error('AUTH_TEMPORARY_BLOCK: Too many failed attempts. Please try again later.') as Error & { retryAfter: number }
    error.retryAfter = 15 * 60
    throw error
  }
}

export async function recordAuthAttempt(context: AuthAttemptContext, result: AuthAttemptResult): Promise<void> {
  const emailHash = hashValue(context.email.toLowerCase().trim())
  const ipHash = hashValue(context.ipAddress)
  const deviceSessionId = context.deviceSessionId

  // Store attempt
  await prisma.authenticationAttempt.create({
    data: {
      emailHash,
      ipHash,
      deviceSessionId,
      route: context.route,
      userAgent: context.userAgent,
      success: result.success,
      failureReason: result.failureReason,
      riskScore: result.success ? 0 : 10
    }
  })

  if (!result.success) {
    // 5 failures in 5 minutes detection
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000)
    
    const recentFailures = await prisma.authenticationAttempt.count({
      where: {
        ipHash,
        success: false,
        createdAt: { gte: fiveMinutesAgo }
      }
    })

    if (recentFailures >= 5) {
      await prisma.securityEvent.create({
        data: {
          eventType: 'REPEATED_LOGIN_FAILURES',
          severity: 'MEDIUM',
          ipHash,
          deviceSessionId,
          sanitizedEvidence: { recentFailures }
        }
      })
      // Intentionally removed thread-sleeping logic (progressive delay)
      // We rely on the persistent block at 10 failures.
    }
  }
}
