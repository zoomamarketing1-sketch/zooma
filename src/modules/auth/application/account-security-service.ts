import { prisma } from '@/lib/db/prisma'
import crypto from 'crypto'
import { setPassword, verifyPasswordAndRehashIfNecessary, validatePasswordPolicy } from './password-service'
import { invalidateAllUserSessions } from '../infrastructure/session'
import { enforceAuthenticationBlock } from './authentication-attempt-service'

export async function getAccountSecuritySummary(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      passwordCredential: true,
      externalIdentities: true,
      sessions: {
        where: { expiresAt: { gt: new Date() } },
        orderBy: { lastUsedAt: 'desc' }
      },
      securityState: true
    }
  })

  if (!user) throw new Error('User not found')

  const recentLogins = await prisma.authenticationAttempt.findMany({
    where: { 
      emailHash: crypto.createHash('sha256').update(user.email).digest('hex') 
    },
    orderBy: { createdAt: 'desc' },
    take: 10,
    select: {
      id: true,
      createdAt: true,
      userAgent: true,
      success: true,
      // Intentionally omitting IP hashes and raw IPs by default as requested in Phase 6A privacy policy
    }
  })

  return {
    hasPassword: !!user.passwordCredential,
    passwordChangedAt: user.passwordCredential?.passwordChangedAt || null,
    linkedAccounts: user.externalIdentities.map(id => ({
      provider: id.provider,
      linkedAt: id.createdAt
    })),
    activeSessions: user.sessions.map(s => ({
      id: s.id, // Opaque identifier for revoking
      lastUsedAt: s.lastUsedAt,
      userAgent: s.userAgent,
      isCurrent: false // This flag will be updated by the caller comparing with the request's session ID
    })),
    recentActivity: recentLogins,
    mfaEnabled: false, // Scaffolded for future
  }
}

export async function revokeSession(userId: string, targetSessionId: string, currentSessionId: string) {
  if (targetSessionId === currentSessionId) {
    throw new Error('SECURITY_ERROR: Cannot revoke current session via this method. Use logout instead.')
  }

  const session = await prisma.session.findUnique({ where: { id: targetSessionId } })
  
  if (!session || session.userId !== userId) {
    throw new Error('SECURITY_ERROR: Session not found or unauthorized.')
  }

  await prisma.session.delete({ where: { id: targetSessionId } })

  await prisma.auditEvent.create({
    data: {
      eventType: 'SESSION_REVOKED',
      actorUserId: userId,
      resourceType: 'SESSION',
      resourceId: targetSessionId
    }
  })
}

export async function revokeAllOtherSessions(userId: string, currentSessionId: string) {
  await prisma.session.deleteMany({
    where: {
      userId,
      id: { not: currentSessionId }
    }
  })

  await prisma.auditEvent.create({
    data: {
      eventType: 'ALL_OTHER_SESSIONS_REVOKED',
      actorUserId: userId,
      resourceType: 'USER',
      resourceId: userId
    }
  })
}

export async function changePassword(userId: string, currentPlain: string, newPlain: string, ipAddress?: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (user) {
    await enforceAuthenticationBlock({
      email: user.email,
      ipAddress: ipAddress || '127.0.0.1',
      route: '/portal/settings/security/change-password'
    })
  }

  const credential = await prisma.passwordCredential.findUnique({ where: { userId } })
  if (!credential) {
    throw new Error('SECURITY_ERROR: User does not have a password set.')
  }

  const isMatch = await verifyPasswordAndRehashIfNecessary(userId, currentPlain, credential.passwordHash)
  if (!isMatch) {
    throw new Error('SECURITY_ERROR: Invalid current password.')
  }

  if (!validatePasswordPolicy(newPlain)) {
    throw new Error('SECURITY_ERROR: Password must be at least 12 characters long.')
  }

  await setPassword(userId, newPlain)

  await prisma.auditEvent.create({
    data: {
      eventType: 'PASSWORD_CHANGED',
      actorUserId: userId,
      resourceType: 'USER',
      resourceId: userId
    }
  })

  // We do NOT automatically invalidate all sessions here by default unless requested,
  // but Phase 6A policy states password change should usually revoke all sessions.
  // Actually, standard behavior usually revokes other sessions, we'll revoke all to be safe.
  await invalidateAllUserSessions(userId)
}

export async function unlinkExternalIdentity(userId: string, provider: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { passwordCredential: true, externalIdentities: true }
  })

  if (!user) throw new Error('User not found')

  if (user.externalIdentities.length === 1 && !user.passwordCredential) {
    throw new Error('SECURITY_ERROR: Cannot unlink the only authentication method. Please set a password first.')
  }

  const identity = user.externalIdentities.find(id => id.provider === provider)
  if (!identity) {
    throw new Error('SECURITY_ERROR: External identity not found.')
  }

  await prisma.externalIdentity.delete({ where: { id: identity.id } })

  await prisma.auditEvent.create({
    data: {
      eventType: 'IDENTITY_UNLINKED',
      actorUserId: userId,
      resourceType: 'EXTERNAL_IDENTITY',
      resourceId: provider,
      metadata: { provider }
    }
  })
}
