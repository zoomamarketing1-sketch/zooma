import { prisma } from '@/lib/db/prisma'
import { hashPassword } from './password-service'
import { createChallenge, verifyChallenge } from './otp-service'
import { encryptRegistration, decryptRegistration } from '../infrastructure/registration-encryption'
import { encryptOutboxPayload } from '@/lib/security/outbox-encryption'
import { enforceAuthenticationBlock, recordAuthAttempt } from './authentication-attempt-service'
import { ChallengePurpose, PrismaClient } from '@prisma/client'
import crypto from 'crypto'

export type RegistrationInput = {
  fullName: string
  businessName: string
  email: string
  password: string
  termsAccepted: boolean
}

export async function startRegistration(input: RegistrationInput, ipAddress: string, userAgent?: string) {
  const normalizedEmail = input.email.toLowerCase().trim()
  const emailHash = crypto.createHash('sha256').update(normalizedEmail).digest('hex')

  await enforceAuthenticationBlock({
    email: normalizedEmail,
    ipAddress,
    route: '/register'
  })

  const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } })
  if (existingUser) {
    await recordAuthAttempt({ email: normalizedEmail, ipAddress, userAgent, route: '/register' }, { success: false, failureReason: 'EMAIL_EXISTS' })
    await hashPassword('dummy_for_timing_consistency')
    return {
      challengeId: crypto.randomUUID(),
      isExisting: true
    }
  }

  const passwordHash = await hashPassword(input.password)
  const idempotencyKey = crypto.randomUUID()
  const pendingRegId = crypto.randomUUID()

  const payload = {
    fullName: input.fullName,
    businessName: input.businessName,
    email: normalizedEmail,
    passwordHash,
    termsAccepted: input.termsAccepted
  }

  const encrypted = encryptRegistration(pendingRegId, payload)
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000)

  const { challengeId } = await prisma.$transaction(async (tx) => {
    const challenge = await createChallenge(
      ChallengePurpose.EMAIL_VERIFICATION,
      emailHash,
      undefined,
      undefined,
      undefined,
      tx
    )

    await tx.pendingRegistration.create({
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

    const outboxEventId = crypto.randomUUID()

    const encryptedPayload = encryptOutboxPayload({
      to: normalizedEmail,
      subject: 'Verify your registration',
      html: `Your OTP is ${challenge.plainOtp}`
    }, {
      eventId: outboxEventId,
      eventType: 'REGISTRATION_OTP',
      purpose: 'EMAIL_VERIFICATION',
      recipientHash: emailHash
    })

    await tx.outboxEvent.create({
      data: {
        id: outboxEventId,
        eventType: 'REGISTRATION_OTP',
        purpose: 'EMAIL_VERIFICATION',
        aggregateId: emailHash,
        payload: encryptedPayload,
        status: 'PENDING',
        nextAttemptAt: new Date()
      }
    })

    return { challengeId: challenge.challengeId }
  })

  await recordAuthAttempt({ email: normalizedEmail, ipAddress, userAgent, route: '/register' }, { success: true })

  return {
    challengeId,
    isExisting: false
  }
}

export async function completeRegistration(challengeId: string, otpCode: string, ipAddress: string, db: PrismaClient = prisma as PrismaClient) {
  await enforceAuthenticationBlock({
    email: 'registration_verify@zooma.local',
    ipAddress,
    route: '/register/verify'
  })

  const verifyResult = await verifyChallenge(challengeId, ChallengePurpose.EMAIL_VERIFICATION, otpCode)
  
  if (!verifyResult.success) {
    throw new Error(verifyResult.error || 'INVALID_OTP')
  }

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

  const payload = decryptRegistration(pendingReg.id, {
    encryptedPayload: pendingReg.encryptedPayload,
    cipherVersion: pendingReg.cipherVersion,
    keyVersion: pendingReg.keyVersion,
    iv: pendingReg.iv,
    authTag: pendingReg.authTag
  }) as { email: string, passwordHash: string, fullName: string, businessName: string, termsAccepted: boolean }

  const termsDoc = await db.legalDocument.findFirst({ where: { documentType: 'TERMS_OF_SERVICE', active: true }, orderBy: { publishedAt: 'desc' } })
  const privacyDoc = await db.legalDocument.findFirst({ where: { documentType: 'PRIVACY_POLICY', active: true }, orderBy: { publishedAt: 'desc' } })

  if (!termsDoc || !privacyDoc) {
    throw new Error('SYSTEM_CONFIGURATION_ERROR: Active legal documents are required for registration')
  }

  const user = await db.$transaction(async (tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0]) => {
    const updated = await tx.pendingRegistration.updateMany({
      where: { id: pendingReg.id, completedAt: null },
      data: { completedAt: new Date() }
    })

    if (updated.count === 0) {
      throw new Error('CONCURRENCY_ERROR: Registration already completed')
    }

    const exists = await tx.user.findUnique({ where: { email: payload.email } })
    if (exists) {
      throw new Error('EMAIL_EXISTS_TRANSACTION')
    }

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
        name: payload.businessName || `client-${Date.now()}`,
        slug: `client-${Date.now()}`,
        clientProfiles: {
          create: {
            companyName: payload.businessName || 'N/A'
          }
        }
      }
    })

    const clientOwnerRole = await tx.role.findUnique({ where: { name: 'CLIENT_OWNER' } })
    if (!clientOwnerRole) {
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

    if (payload.termsAccepted) {
      await tx.legalAcceptance.createMany({
        data: [
          { userId: newUser.id, legalDocumentId: termsDoc.id, ipAddress },
          { userId: newUser.id, legalDocumentId: privacyDoc.id, ipAddress }
        ]
      })
    }

    await tx.securityEvent.create({
      data: {
        eventType: 'USER_REGISTERED',
        userId: newUser.id,
        tenantId: tenant.id,
        ipHash: crypto.createHash('sha256').update(ipAddress).digest('hex'),
        severity: 'INFO'
      }
    })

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
  
  const emailHash = crypto.createHash('sha256').update(normalizedEmail).digest('hex')
  const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } })
  if (existingUser) {
    await hashPassword('dummy_for_timing_consistency')
    return { success: true, challengeId: crypto.randomUUID() }
  }

  const { challengeId } = await prisma.$transaction(async (tx) => {
    const challenge = await createChallenge(
      ChallengePurpose.EMAIL_VERIFICATION,
      emailHash,
      undefined,
      undefined,
      undefined,
      tx
    )

    const outboxEventId = crypto.randomUUID()
    
    const encryptedPayload = encryptOutboxPayload({
      to: normalizedEmail,
      subject: 'Verify your registration',
      html: `Your OTP is ${challenge.plainOtp}`
    }, {
      eventId: outboxEventId,
      eventType: 'REGISTRATION_OTP',
      purpose: 'EMAIL_VERIFICATION',
      recipientHash: emailHash
    })

    await tx.outboxEvent.create({
      data: {
        id: outboxEventId,
        eventType: 'REGISTRATION_OTP',
        purpose: 'EMAIL_VERIFICATION',
        aggregateId: emailHash,
        payload: encryptedPayload,
        status: 'PENDING',
        nextAttemptAt: new Date()
      }
    })

    return { challengeId: challenge.challengeId }
  })
  
  return { challengeId, success: true }
}
