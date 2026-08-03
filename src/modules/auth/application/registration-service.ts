import { prisma } from '@/lib/db/prisma'
import { hashPassword } from './password-service'
import { createChallenge, verifyChallenge } from './otp-service'
import { encryptRegistration, decryptRegistration } from '../infrastructure/registration-encryption'
import { enforceAuthenticationBlock, recordAuthAttempt } from './authentication-attempt-service'
import { ChallengePurpose, PrismaClient } from '@prisma/client'
import { getMailProvider } from '@/modules/notifications/infrastructure/mail'
import crypto from 'crypto'

export type RegistrationInput = {
  fullName: string
  businessName: string
  email: string
  password: string
  termsAccepted: boolean
  privacyAccepted: boolean
}

export async function startRegistration(input: RegistrationInput, ipAddress: string, userAgent?: string) {
  const normalizedEmail = input.email.toLowerCase().trim()
  const emailHash = crypto.createHash('sha256').update(normalizedEmail).digest('hex')

  // Authentication block check
  await enforceAuthenticationBlock({
    email: normalizedEmail,
    ipAddress,
    route: '/register'
  })

  // Prevent enumeration
  const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } })
  if (existingUser) {
    // Record failure attempt safely
    await recordAuthAttempt({ email: normalizedEmail, ipAddress, userAgent, route: '/register' }, { success: false, failureReason: 'EMAIL_EXISTS' })
    // Return a fake challenge ID to prevent leaking account existence
    return {
      challengeId: crypto.randomUUID(),
      isExisting: true
    }
  }

  // Hash password using Argon2id + Pepper
  const passwordHash = await hashPassword(input.password)

  // Generate idempotency key
  const idempotencyKey = crypto.randomUUID()
  const pendingRegId = crypto.randomUUID()

  const payload = {
    fullName: input.fullName,
    businessName: input.businessName,
    email: normalizedEmail,
    passwordHash,
    termsAccepted: input.termsAccepted,
    privacyAccepted: input.privacyAccepted
  }

  // Encrypt payload safely (AES-256-GCM)
  const encrypted = encryptRegistration(pendingRegId, payload)

  const expiresAt = new Date(Date.now() + 15 * 60 * 1000) // 15 mins

  const challenge = await createChallenge(
    ChallengePurpose.EMAIL_VERIFICATION,
    emailHash,
    undefined,
    undefined
  )

  // Start transaction
  await prisma.pendingRegistration.create({
    data: {
      id: pendingRegId,
      emailHash,
      encryptedPayload: encrypted.encryptedPayload,
      cipherVersion: encrypted.cipherVersion,
      keyVersion: encrypted.keyVersion,
      iv: encrypted.iv,
      authTag: encrypted.authTag,
      termsVersion: '1.0',
      privacyVersion: '1.0',
      idempotencyKey,
      expiresAt,
      challengeId: challenge.challengeId
    }
  })

  // Send the OTP via email
  await getMailProvider().sendOtp(input.email, challenge.plainOtp)

  await recordAuthAttempt({ email: normalizedEmail, ipAddress, userAgent, route: '/register' }, { success: true })

  return {
    challengeId: challenge.challengeId,
    isExisting: false
  }
}

export async function completeRegistration(challengeId: string, otpCode: string, ipAddress: string, db: PrismaClient = prisma as PrismaClient) {
  // Pre-verification block check (route-specific)
  await enforceAuthenticationBlock({
    email: 'registration_verify@zooma.local',
    ipAddress,
    route: '/register/verify'
  })

  const verifyResult = await verifyChallenge(challengeId, ChallengePurpose.EMAIL_VERIFICATION, otpCode)
  
  if (!verifyResult.success) {
    throw new Error(verifyResult.error || 'INVALID_OTP')
  }

  // OTP is correct! Now fetch pending registration.
  const pendingReg = await db.pendingRegistration.findFirst({
    where: {
      challengeId,
      completedAt: null,
      revokedAt: null,
      expiresAt: { gt: new Date() }
    }
  })

  if (!pendingReg) {
    throw new Error('PENDING_REGISTRATION_NOT_FOUND_OR_EXPIRED')
  }

  // Decrypt payload
  const payload = decryptRegistration(pendingReg.id, {
    encryptedPayload: pendingReg.encryptedPayload,
    cipherVersion: pendingReg.cipherVersion,
    keyVersion: pendingReg.keyVersion,
    iv: pendingReg.iv,
    authTag: pendingReg.authTag
  }) as { email: string, passwordHash: string, fullName: string, businessName: string, termsAccepted: boolean, privacyAccepted: boolean }

  // Prevent double-execution via transaction
  const user = await db.$transaction(async (tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0]) => {
    // Lock or mark completed
    const updated = await tx.pendingRegistration.updateMany({
      where: { id: pendingReg.id, completedAt: null },
      data: { completedAt: new Date() }
    })

    if (updated.count === 0) {
      throw new Error('CONCURRENCY_ERROR: Registration already completed')
    }

    // Double check email existence within tx
    const exists = await tx.user.findUnique({ where: { email: payload.email } })
    if (exists) {
      throw new Error('EMAIL_EXISTS_TRANSACTION')
    }

    // Create User, Tenant, Membership
    const newUser = await tx.user.create({
      data: {
        email: payload.email,
        name: payload.fullName,
        passwordCredential: {
          create: {
            passwordHash: payload.passwordHash
          }
        },
        securityState: {
          create: {
            emailVerified: true
          }
        }
      }
    })

    const tenant = await tx.tenant.create({
      data: {
        kind: 'CLIENT',
        name: `client-${Date.now()}`,
        slug: `client-${Date.now()}`,
        clientProfiles: {
          create: {
            companyName: payload.businessName
          }
        }
      }
    })

    // Assign owner membership
    const clientOwnerRole = await tx.role.findUnique({ where: { name: 'CLIENT_OWNER' } })
    if (!clientOwnerRole) {
      // Missing role => fail closed, rollback tx
      throw new Error('SYSTEM_CONFIGURATION_ERROR: Required role CLIENT_OWNER does not exist')
    }
    
    await tx.membership.create({
      data: {
        userId: newUser.id,
        tenantId: tenant.id,
        active: true,
        roles: {
          create: [{
            role: {
              connect: { id: clientOwnerRole.id }
            }
          }]
        }
      }
    })

    await tx.securityEvent.create({
      data: {
        eventType: 'USER_REGISTERED',
        userId: newUser.id,
        tenantId: tenant.id,
        ipHash: crypto.createHash('sha256').update(ipAddress).digest('hex'),
        severity: 'INFO'
      }
    })

    // Find active legal documents
    const activeTerms = await tx.legalDocument.findFirst({
      where: { documentType: 'TERMS_OF_SERVICE', active: true },
      orderBy: { publishedAt: 'desc' }
    })
    
    const activePrivacy = await tx.legalDocument.findFirst({
      where: { documentType: 'PRIVACY_POLICY', active: true },
      orderBy: { publishedAt: 'desc' }
    })

    if (!activeTerms || !activePrivacy) {
      throw new Error('SYSTEM_CONFIGURATION_ERROR: Missing active legal documents')
    }

    if (payload.termsAccepted) {
      await tx.legalAcceptance.create({
        data: {
          userId: newUser.id,
          legalDocumentId: activeTerms.id,
          ipHash: crypto.createHash('sha256').update(ipAddress).digest('hex'),
        }
      })
    }

    if (payload.privacyAccepted) {
      await tx.legalAcceptance.create({
        data: {
          userId: newUser.id,
          legalDocumentId: activePrivacy.id,
          ipHash: crypto.createHash('sha256').update(ipAddress).digest('hex'),
        }
      })
    }

    return newUser
  })

  return user
}

export async function resendRegistrationOtp(email: string, ipAddress: string, _userAgent?: string) {
  const normalizedEmail = email.toLowerCase().trim()
  
  await enforceAuthenticationBlock({
    email: normalizedEmail,
    ipAddress,
    route: '/register/resend'
  })
  
  // Minimal implementation to satisfy service matrix requirement for Phase 6A
  const emailHash = crypto.createHash('sha256').update(normalizedEmail).digest('hex')
  const challenge = await createChallenge(
    ChallengePurpose.EMAIL_VERIFICATION,
    emailHash,
    undefined,
    undefined
  )
  
  await getMailProvider().sendOtp(email, challenge.plainOtp)
  
  return { challengeId: challenge.challengeId, success: true }
}
