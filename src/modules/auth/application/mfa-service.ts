import { authenticator } from '../infrastructure/otplib-adapter'
import QRCode from 'qrcode'
import crypto from 'crypto'
import { prisma } from '@/lib/db/prisma'
import { encryptSecret, decryptSecret } from '@/lib/security/encryption'

const ISSUER = 'ZOOMA'
const STEP_UP_DURATION_MS = 15 * 60 * 1000 // 15 minutes of assurance

export async function generateTotpSecret(userEmail: string) {
  const secret = authenticator.generateSecret()
  const uri = authenticator.keyuri(userEmail, ISSUER, secret)
  const qrCodeDataUrl = await QRCode.toDataURL(uri)
  
  return {
    secret, // Must only be shown once during enrollment, then encrypted and saved
    qrCodeDataUrl,
    uri
  }
}

export async function enrollMfa(userId: string, plainSecret: string, code: string) {
  // Validate code against the provided secret before saving
  const isValid = authenticator.verify({ token: code, secret: plainSecret })
  if (!isValid) {
    throw new Error('Invalid TOTP code.')
  }

  // Prevent duplicate enrollments
  const existing = await prisma.mfaCredential.findFirst({
    where: { userId, active: true }
  })
  
  if (existing) {
    throw new Error('MFA is already active on this account.')
  }

  const encryptedSecret = encryptSecret(plainSecret)
  
  // Generate 8 recovery codes
  const recoveryCodes = Array.from({ length: 8 }, () => crypto.randomBytes(4).toString('hex').toUpperCase())
  const recoveryHashes = recoveryCodes.map(code => {
    // A simple SHA-256 hash is fine for these randomly generated 8-char codes
    const hash = crypto.createHash('sha256').update(code).digest('hex')
    return hash
  })

  await prisma.$transaction(async (tx) => {
    await tx.mfaCredential.create({
      data: {
        userId,
        type: 'TOTP',
        secret: encryptedSecret,
        active: true
      }
    })

    // Remove any old unused recovery codes just in case
    await tx.recoveryCode.deleteMany({ where: { userId } })

    await tx.recoveryCode.createMany({
      data: recoveryHashes.map(hash => ({
        userId,
        hash
      }))
    })

    // Audit Log
    await tx.auditEvent.create({
      data: {
        tenantId: process.env.ZOOMA_INTERNAL_TENANT_ID!, // Or appropriate client tenant
        actorUserId: userId,
        eventType: 'MFA_ENROLLED',
        resourceType: 'USER',
        resourceId: userId,
        ipAddress: 'server',
        metadata: { type: 'TOTP' }
      }
    })
  })

  // We return the plain recovery codes ONCE
  return recoveryCodes
}

export async function verifyMfa(userId: string, code: string): Promise<boolean> {
  const cred = await prisma.mfaCredential.findFirst({
    where: { userId, type: 'TOTP', active: true }
  })

  if (!cred || !cred.secret) {
    throw new Error('MFA not enrolled or active.')
  }

  const plainSecret = decryptSecret(cred.secret)
  return authenticator.verify({ token: code, secret: plainSecret })
}

export async function consumeRecoveryCode(userId: string, code: string): Promise<boolean> {
  const hash = crypto.createHash('sha256').update(code.toUpperCase().replace(/\s/g, '')).digest('hex')
  
  const record = await prisma.recoveryCode.findFirst({
    where: { userId, hash, usedAt: null }
  })

  if (!record) {
    return false
  }

  // Consume it transactionally
  await prisma.recoveryCode.update({
    where: { id: record.id },
    data: { usedAt: new Date() }
  })

  return true
}

export async function applyStepUpAssurance(sessionId: string) {
  const expiresAt = new Date(Date.now() + STEP_UP_DURATION_MS)
  await prisma.session.update({
    where: { id: sessionId },
    data: { 
      mfaVerifiedAt: new Date(),
      mfaAssuranceExpiresAt: expiresAt
    }
  })
}

export async function revokeStepUpAssurance(sessionId: string) {
  await prisma.session.update({
    where: { id: sessionId },
    data: { 
      mfaAssuranceExpiresAt: new Date(0) // Expire immediately
    }
  })
}
