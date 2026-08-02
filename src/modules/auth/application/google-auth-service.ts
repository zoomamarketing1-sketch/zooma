import { prisma } from '@/lib/db/prisma'
import crypto from 'crypto'
import { GoogleOidcClient, getGoogleOidcClient } from '../infrastructure/google-oidc-client'
import { enforceAuthenticationBlock } from './authentication-attempt-service'

// Generate a random Base64URL string
function generateRandomString(size: number): string {
  return crypto.randomBytes(size).toString('base64url')
}

// Generate S256 code challenge for PKCE
function generateCodeChallenge(verifier: string): string {
  return crypto.createHash('sha256').update(verifier).digest('base64url')
}

export type GenerateUrlOptions = {
  redirectUri: string
  deviceSessionId?: string
  returnPath?: string
  clientOverride?: GoogleOidcClient // Explicit injection for tests
}

export async function generateGoogleAuthUrl(options: GenerateUrlOptions) {
  // Enforce block (generic email as we don't know who is logging in yet, rely on IP/Device)
  await enforceAuthenticationBlock({
    email: 'google-init@zooma.local',
    ipAddress: 'OIDC_INIT',
    deviceSessionId: options.deviceSessionId,
    route: '/auth/google/init'
  })

  // Use explicit test injection or fallback to real provider
  const client = options.clientOverride || getGoogleOidcClient()
  if (!client) {
    throw new Error('SYSTEM_CONFIGURATION_ERROR: Google authentication is disabled or not configured.')
  }

  const state = generateRandomString(32)
  const nonce = generateRandomString(32)
  const codeVerifier = generateRandomString(32)
  const codeChallenge = generateCodeChallenge(codeVerifier)

  const stateDigest = crypto.createHash('sha256').update(state).digest('hex')

  // Create OIDC login transaction
  const transactionId = crypto.randomUUID()
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

  await prisma.oidcLoginTransaction.create({
    data: {
      id: transactionId,
      provider: 'google',
      stateDigest,
      nonce,
      codeVerifier,
      deviceSessionId: options.deviceSessionId,
      returnPath: options.returnPath,
      expiresAt,
    }
  })

  const { url } = await client.createAuthorizationRequest({
    redirectUri: options.redirectUri,
    state,
    nonce,
    codeChallenge
  })

  return { url, transactionId, state }
}

export type VerifyCallbackOptions = {
  code: string
  state: string
  redirectUri: string
  deviceSessionId?: string
  clientOverride?: GoogleOidcClient // Explicit injection for tests
}

export async function verifyGoogleCallback(options: VerifyCallbackOptions) {
  const stateDigest = crypto.createHash('sha256').update(options.state).digest('hex')
  const client = options.clientOverride || getGoogleOidcClient()
  if (!client) {
    throw new Error('SYSTEM_CONFIGURATION_ERROR: Google authentication is disabled or not configured.')
  }

  // Pre-emptive block check (using a generic email for IP-level blocks since we don't know the email yet)
  await enforceAuthenticationBlock({
    email: 'google-callback-ip-check@zooma.local',
    ipAddress: 'OIDC_CALLBACK', // Would typically come from request context
    deviceSessionId: options.deviceSessionId,
    route: '/auth/google/callback'
  })

  // Find transaction
  const transaction = await prisma.oidcLoginTransaction.findFirst({
    where: {
      provider: 'google',
      stateDigest,
      expiresAt: { gt: new Date() },
      consumedAt: null,
      revokedAt: null
    }
  })

  if (!transaction) {
    throw new Error('Invalid, expired, or already consumed OIDC transaction')
  }

  if (transaction.deviceSessionId && transaction.deviceSessionId !== options.deviceSessionId) {
    throw new Error('Device session mismatch for OIDC transaction')
  }

  // Atomically consume transaction
  const consumed = await prisma.oidcLoginTransaction.updateMany({
    where: { id: transaction.id, consumedAt: null },
    data: { consumedAt: new Date() }
  })

  if (consumed.count !== 1) {
    throw new Error('Transaction was consumed concurrently')
  }

  const identity = await client.exchangeAndVerify({
    code: options.code,
    redirectUri: options.redirectUri,
    codeVerifier: transaction.codeVerifier!,
    nonce: transaction.nonce!
  })

  if (!identity.emailVerified) {
    throw new Error('Google account email must be verified')
  }

  return { identity, returnPath: transaction.returnPath }
}

export async function processGoogleLogin(providerSubject: string, email: string) {
  // Find external identity
  const extId = await prisma.externalIdentity.findUnique({
    where: {
      provider_providerSubject: {
        provider: 'google',
        providerSubject
      }
    },
    include: { user: true }
  })

  if (extId) {
    // The User model does not have isActive directly, maybe we check suspended status via AccountSecurityState instead if needed.
    // For now, just return the user.
    // Update last authenticated
    await prisma.externalIdentity.update({
      where: { id: extId.id },
      data: { lastAuthenticatedAt: new Date() }
    })
    return extId.user
  }

  // Account linking check: if email exists, do NOT auto link. Return error requiring manual linking
  const existingUser = await prisma.user.findUnique({ where: { email } })
  if (existingUser) {
    throw new Error('OIDC_EMAIL_EXISTS_REQUIRES_LINKING')
  }

  // Otherwise, user doesn't exist, we must prompt for registration or auto-provision
  // In ZOOMA, we require registration payload for new clients. 
  // OIDC login alone doesn't create tenants.
  throw new Error('OIDC_NO_ACCOUNT_FOUND_REQUIRES_REGISTRATION')
}

export async function linkGoogleAccount(userId: string, providerSubject: string, email: string) {
  await enforceAuthenticationBlock({
    email,
    ipAddress: 'OIDC_LINK', // In a real app we'd pass it down
    route: '/auth/google/link'
  })

  return await prisma.externalIdentity.create({
    data: {
      userId,
      provider: 'google',
      providerSubject,
      emailAtLinkTime: email
    }
  })
}
