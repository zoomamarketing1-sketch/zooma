import crypto from 'crypto'
import { prisma } from '@/lib/db/prisma'
import { createChallenge, verifyChallenge } from './otp-service'
import { hashPassword, validatePasswordPolicy } from './password-service'
import { enforceAuthenticationBlock } from './authentication-attempt-service'

import { ChallengePurpose } from '@prisma/client'
import { getMailProvider } from '@/modules/notifications/infrastructure/mail'

export async function requestPasswordReset(email: string, ipAddress?: string, userAgent?: string) {
  const emailLower = email.toLowerCase().trim()
  const emailHash = crypto.createHash('sha256').update(emailLower).digest('hex')

  await enforceAuthenticationBlock({
    email: emailLower,
    ipAddress: ipAddress || '127.0.0.1',
    route: '/forgot-password/request'
  })

  const user = await prisma.user.findUnique({ where: { email: emailLower } })
  
  // We still create the challenge even if the user doesn't exist to resist timing/enumeration attacks
  const { challengeId, plainOtp } = await createChallenge(
    ChallengePurpose.PASSWORD_RESET,
    emailHash,
    user?.id,
    undefined,
    { ipAddress, userAgent }
  )

  if (user) {
    await getMailProvider().sendOtp(email, plainOtp)
  } else {
    // To maintain timing consistency without a full thread sleep, we do a dummy password hash
    // which takes roughly the same time as sending an email in a background task (or standard argon2 time)
    await hashPassword('dummy_for_timing_consistency')
  }

  // Always return a generic success and the challengeId so the client can attempt OTP verification
  // The challenge exists regardless of whether the user exists, preventing enumeration.
  return { success: true, challengeId, message: 'If the email exists, instructions will be sent.' }
}

export async function verifyResetOtp(challengeId: string, otp: string, ipAddress?: string) {
  const challenge = await prisma.securityChallenge.findUnique({ where: { id: challengeId } })
  if (challenge && challenge.userId) {
    const user = await prisma.user.findUnique({ where: { id: challenge.userId } })
    if (user) {
      await enforceAuthenticationBlock({
        email: user.email,
        ipAddress: ipAddress || '127.0.0.1',
        route: '/forgot-password/verify'
      })
    }
  }

  const result = await verifyChallenge(challengeId, ChallengePurpose.PASSWORD_RESET, otp)

  if (!result.success || !result.challenge) {
    throw new Error('VERIFICATION_FAILED: Invalid or expired code.')
  }

  // Generate a short-lived reset grant token, bound to the user
  const resetGrantToken = crypto.randomBytes(32).toString('base64url')
  const grantTokenHash = crypto.createHash('sha256').update(resetGrantToken).digest('hex')
  
  // Store it in riskContext or create a new specific challenge?
  // We can just update the riskContext of the consumed challenge to hold the grant token hash
  // and grant token expiration (e.g. 15 minutes)
  const grantExpiresAt = Date.now() + 15 * 60 * 1000

  await prisma.securityChallenge.update({
    where: { id: challengeId },
    data: {
      riskContext: {
        ...(result.challenge.riskContext as Record<string, unknown>),
        grantTokenHash,
        grantExpiresAt
      }
    }
  })

  return { resetGrantToken, challengeId }
}

export async function executePasswordReset(challengeId: string, resetGrantToken: string, newPassword: string, ipAddress?: string) {
  const challengeBlock = await prisma.securityChallenge.findUnique({ where: { id: challengeId } })
  if (challengeBlock && challengeBlock.userId) {
    const user = await prisma.user.findUnique({ where: { id: challengeBlock.userId } })
    if (user) {
      await enforceAuthenticationBlock({
        email: user.email,
        ipAddress: ipAddress || '127.0.0.1',
        route: '/forgot-password/execute'
      })
    }
  }

  if (!validatePasswordPolicy(newPassword)) {
    throw new Error('VALIDATION_ERROR: Password does not meet security requirements.')
  }

  const challenge = await prisma.securityChallenge.findUnique({ where: { id: challengeId } })
  if (!challenge || !challenge.consumedAt || challenge.purpose !== ChallengePurpose.PASSWORD_RESET) {
    throw new Error('VERIFICATION_FAILED: Invalid reset session.')
  }

  const context = challenge.riskContext as Record<string, unknown>
  if (!context || !context.grantTokenHash || !context.grantExpiresAt) {
    throw new Error('VERIFICATION_FAILED: Reset grant not found.')
  }

  if (Date.now() > (context.grantExpiresAt as number)) {
    throw new Error('VERIFICATION_FAILED: Reset grant expired.')
  }

  const expectedHash = crypto.createHash('sha256').update(resetGrantToken).digest('hex')
  if (expectedHash !== context.grantTokenHash) {
    throw new Error('VERIFICATION_FAILED: Invalid reset grant token.')
  }

  if (!challenge.userId) {
    throw new Error('VERIFICATION_FAILED: No user associated with this reset.')
  }

  const userId = challenge.userId

  const hashedPassword = await hashPassword(newPassword)

  // Transaction: change password, revoke sessions, revoke all other reset challenges, create audit
  await prisma.$transaction(async (tx) => {
    await tx.passwordCredential.upsert({
      where: { userId },
      update: {
        passwordHash: hashedPassword,
        algorithmVersion: 1,
        passwordChangedAt: new Date()
      },
      create: {
        userId,
        passwordHash: hashedPassword,
        algorithmVersion: 1
      }
    })

    // Invalidate sessions via prisma
    await tx.session.deleteMany({
      where: { userId }
    })

    // Revoke all other active reset challenges for this user
    await tx.securityChallenge.updateMany({
      where: {
        userId,
        purpose: ChallengePurpose.PASSWORD_RESET,
        revokedAt: null,
        consumedAt: null
      },
      data: {
        revokedAt: new Date()
      }
    })

    // Destroy the grant token so it can't be reused
    await tx.securityChallenge.update({
      where: { id: challengeId },
      data: {
        riskContext: {
          ...context,
          grantTokenHash: null,
          grantExpiresAt: null
        }
      }
    })

    await tx.auditEvent.create({
      data: {
        eventType: 'PASSWORD_RESET',
        actorUserId: userId,
        resourceType: 'USER',
        resourceId: userId,
        ipAddress: context.ipAddress as string | undefined,
        userAgent: context.userAgent as string | undefined
      }
    })

    await tx.securityEvent.create({
      data: {
        eventType: 'PASSWORD_RESET',
        severity: 'INFO',
        userId: userId,
        ipHash: (context.ipAddress as string | undefined) ? crypto.createHash('sha256').update(context.ipAddress as string).digest('hex') : null,
        userAgent: context.userAgent as string | undefined
      }
    })
  })

  // We do NOT return a session here. User must log in again manually.
}

export async function resendPasswordResetOtp(email: string, ipAddress: string, userAgent?: string) {
  const emailLower = email.toLowerCase().trim()
  
  await enforceAuthenticationBlock({
    email: emailLower,
    ipAddress,
    route: '/forgot-password/resend'
  })
  
  // Minimal implementation to satisfy service matrix requirement for Phase 6A
  const emailHash = crypto.createHash('sha256').update(emailLower).digest('hex')
  const user = await prisma.user.findUnique({ where: { email: emailLower } })
  const challenge = await createChallenge(
    ChallengePurpose.PASSWORD_RESET,
    emailHash,
    user?.id,
    undefined,
    { ipAddress, userAgent }
  )
  
  if (user) {
    await getMailProvider().sendOtp(email, challenge.plainOtp)
  }
  
  return { challengeId: challenge.challengeId, success: true }
}
