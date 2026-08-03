import crypto from 'crypto'
import { prisma } from '@/lib/db/prisma'
import { ChallengePurpose, SecurityChallenge } from '@prisma/client'

// Config
const OTP_LENGTH = 6
const OTP_TTL_MINUTES = 5
const OTP_COOLDOWN_SECONDS = 60
const MAX_VERIFICATION_ATTEMPTS = 5
const MAX_SENDS_PER_15_MIN = 3

export type CreateChallengeResult = {
  challengeId: string
  plainOtp: string
}

function getOtpSecret(): Buffer {
  const secret = process.env.OTP_SECRET
  if (!secret) {
    if (process.env.NODE_ENV === 'production' || process.env.APP_ENV === 'preview') {
      throw new Error('PRODUCTION_CONFIGURATION_ERROR: OTP_SECRET is missing.')
    }
    return Buffer.from('default_insecure_development_otp_secret_do_not_use_in_prod')
  }
  return Buffer.from(secret, 'hex')
}

export function generateSecureOtp(): string {
  // Generate a random number between 0 and 999999
  // Using crypto.randomInt ensures uniform distribution
  const num = crypto.randomInt(0, 1000000)
  return num.toString().padStart(OTP_LENGTH, '0')
}

export function digestOtp(challengeId: string, plainOtp: string, purpose: ChallengePurpose): string {
  // Bind the OTP digest to the challenge ID and purpose to prevent replay or cross-purpose attacks
  const payload = `ZOOMA:OTP:v1:${challengeId}:${purpose}:${plainOtp}`
  return crypto.createHmac('sha256', getOtpSecret()).update(payload).digest('hex')
}

export function generateChallengeId(): string {
  return crypto.randomBytes(24).toString('base64url')
}

export async function checkRateLimit(emailHash: string, purpose: ChallengePurpose, tx: any = prisma): Promise<boolean> {
  const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000)
  const recentChallenges = await tx.securityChallenge.count({
    where: {
      emailHash,
      purpose,
      createdAt: { gte: fifteenMinutesAgo },
    },
  })
  return recentChallenges < MAX_SENDS_PER_15_MIN
}

export async function createChallenge(
  purpose: ChallengePurpose,
  emailHash: string,
  userId?: string,
  idempotencyKey?: string,
  riskContext?: unknown,
  tx: any = prisma
): Promise<CreateChallengeResult> {
  
  if (idempotencyKey) {
    const existing = await tx.securityChallenge.findUnique({ where: { idempotencyKey } })
    if (existing && existing.purpose === purpose && !existing.consumedAt && !existing.revokedAt) {
      if (existing.expiresAt > new Date()) {
        // Warning: this doesn't return the plainOTP because we don't store it. 
        // Idempotency usually means we return a success but we can't resend the exact OTP.
        // In practice, we should just enforce rate limits instead of pure idempotency for the OTP send itself,
        // unless it's within seconds.
      }
    }
  }

  // Enforce rate limits
  const isAllowed = await checkRateLimit(emailHash, purpose, tx)
  if (!isAllowed) {
    throw new Error('RATE_LIMIT_EXCEEDED: Too many OTP requests for this email.')
  }

  // Revoke previous active challenges for this email and purpose
  await tx.securityChallenge.updateMany({
    where: {
      emailHash,
      purpose,
      consumedAt: null,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  })

  const challengeId = generateChallengeId()
  const plainOtp = generateSecureOtp()
  const otpDigest = digestOtp(challengeId, plainOtp, purpose)

  const now = Date.now()
  const expiresAt = new Date(now + OTP_TTL_MINUTES * 60 * 1000)
  const resendAvailableAt = new Date(now + OTP_COOLDOWN_SECONDS * 1000)

  await tx.securityChallenge.create({
    data: {
      id: challengeId,
      purpose,
      emailHash,
      userId,
      otpDigest,
      expiresAt,
      resendAvailableAt,
      maxAttempts: MAX_VERIFICATION_ATTEMPTS,
      riskContext: riskContext ? riskContext : undefined,
      idempotencyKey,
    },
  })

  return { challengeId, plainOtp }
}

export async function verifyChallenge(
  challengeId: string,
  purpose: ChallengePurpose,
  plainOtp: string
): Promise<{ success: boolean; challenge?: SecurityChallenge; error?: string }> {
  
  const challenge = await prisma.securityChallenge.findUnique({
    where: { id: challengeId },
  })

  if (!challenge) {
    return { success: false, error: 'NOT_FOUND' }
  }

  if (challenge.purpose !== purpose) {
    return { success: false, error: 'PURPOSE_MISMATCH' }
  }

  if (challenge.consumedAt || challenge.revokedAt) {
    return { success: false, error: 'ALREADY_CONSUMED_OR_REVOKED' }
  }

  if (challenge.expiresAt < new Date()) {
    return { success: false, error: 'EXPIRED' }
  }

  if (challenge.attemptCount >= challenge.maxAttempts) {
    return { success: false, error: 'MAX_ATTEMPTS_REACHED' }
  }

  if (!/^\d{6}$/.test(plainOtp)) {
    return { success: false, error: 'INVALID_FORMAT' }
  }

  // Increment attempts
  await prisma.securityChallenge.update({
    where: { id: challengeId },
    data: { attemptCount: { increment: 1 } },
  })

  const expectedDigest = digestOtp(challengeId, plainOtp, purpose)
  
  // Constant-time comparison
  let isMatch = true
  try {
    const expectedBuf = Buffer.from(expectedDigest, 'hex')
    const actualBuf = Buffer.from(challenge.otpDigest!, 'hex')
    
    // Explicit equal-length check before timingSafeEqual
    if (expectedBuf.length !== actualBuf.length || actualBuf.length !== 32) {
      isMatch = false
    } else {
      isMatch = crypto.timingSafeEqual(expectedBuf, actualBuf)
    }
  } catch (__e) {
    isMatch = false
  }

  if (!isMatch) {
    return { success: false, error: 'INVALID_OTP' }
  }

  // Valid, mark as consumed
  const consumedChallenge = await prisma.securityChallenge.update({
    where: { id: challengeId },
    data: { consumedAt: new Date() },
  })

  return { success: true, challenge: consumedChallenge }
}
