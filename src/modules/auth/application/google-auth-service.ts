import { prisma } from '@/lib/db/prisma'
import crypto from 'crypto'
import { GoogleOidcClient, getGoogleOidcClient } from '../infrastructure/google-oidc-client'
import { enforceAuthenticationBlock } from './authentication-attempt-service'
import { ServerEnv } from '@/lib/env/server-env'

function generateRandomString(size: number): string {
  return crypto.randomBytes(size).toString('base64url')
}

function generateCodeChallenge(verifier: string): string {
  return crypto.createHash('sha256').update(verifier).digest('base64url')
}

export type GenerateUrlOptions = {
  deviceSessionId?: string
  returnPath?: string
  clientOverride?: GoogleOidcClient
}

export async function generateGoogleAuthUrl(options: GenerateUrlOptions) {
  try {
    await enforceAuthenticationBlock({
      email: 'google-init@zooma.local',
      ipAddress: 'OIDC_INIT',
      deviceSessionId: options.deviceSessionId,
      route: '/auth/google/init'
    })
  } catch (err: any) {
    if (err.message.includes('RATE_LIMIT_PROVIDER_ERROR') || err.message.includes('CONFIGURATION_ERROR')) {
      const e = new Error(err.message)
      ;(e as any).code = err.message.includes('CONFIGURATION_ERROR') ? 'RATE_LIMIT_CONFIGURATION_ERROR' : 'RATE_LIMIT_PROVIDER_ERROR'
      throw e
    }
    throw err
  }

  const client = options.clientOverride || getGoogleOidcClient()
  if (!client) {
    const err = new Error('Google Auth disabled')
    ;(err as any).code = 'GOOGLE_AUTH_DISABLED'
    throw err
  }

  const state = generateRandomString(32)
  const nonce = generateRandomString(32)
  const codeVerifier = generateRandomString(32)
  const codeChallenge = generateCodeChallenge(codeVerifier)
  const stateDigest = crypto.createHash('sha256').update(state).digest('hex')

  const transactionId = crypto.randomUUID()
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000)

  try {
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
  } catch (error) {
    const err = new Error('Database unavailable or storage failed')
    ;(err as any).code = 'OIDC_TRANSACTION_STORAGE_ERROR'
    throw err
  }

  const { url } = await client.createAuthorizationRequest({
    state,
    nonce,
    codeChallenge
  })

  return { url, transactionId, state }
}

export type VerifyCallbackOptions = {
  code: string
  state: string
  deviceSessionId?: string
  clientOverride?: GoogleOidcClient
}

export async function verifyGoogleCallback(options: VerifyCallbackOptions) {
  const stateDigest = crypto.createHash('sha256').update(options.state).digest('hex')
  const client = options.clientOverride || getGoogleOidcClient()
  if (!client) {
    const err = new Error('Google Auth disabled')
    ;(err as any).code = 'GOOGLE_AUTH_DISABLED'
    throw err
  }

  try {
    await enforceAuthenticationBlock({
      email: 'google-callback@zooma.local',
      ipAddress: 'OIDC_CALLBACK',
      deviceSessionId: options.deviceSessionId,
      route: '/auth/google/callback'
    })
  } catch (err: any) {
    if (err.message.includes('RATE_LIMIT_PROVIDER_ERROR') || err.message.includes('CONFIGURATION_ERROR')) {
      const e = new Error(err.message)
      ;(e as any).code = err.message.includes('CONFIGURATION_ERROR') ? 'RATE_LIMIT_CONFIGURATION_ERROR' : 'RATE_LIMIT_PROVIDER_ERROR'
      throw e
    }
    throw err
  }

  let transaction
  try {
    transaction = await prisma.oidcLoginTransaction.findFirst({
      where: {
        provider: 'google',
        stateDigest,
        expiresAt: { gt: new Date() },
        consumedAt: null,
        revokedAt: null
      }
    })
  } catch (error) {
    const err = new Error('DATABASE_UNAVAILABLE')
    ;(err as any).code = 'DATABASE_UNAVAILABLE'
    throw err
  }

  if (!transaction) {
    throw new Error('Invalid, expired, or already consumed OIDC transaction')
  }

  if (transaction.deviceSessionId && transaction.deviceSessionId !== options.deviceSessionId) {
    throw new Error('Device session mismatch')
  }

  let consumed
  try {
    consumed = await prisma.oidcLoginTransaction.updateMany({
      where: { id: transaction.id, consumedAt: null },
      data: { consumedAt: new Date() }
    })
  } catch (error) {
    const err = new Error('DATABASE_UNAVAILABLE')
    ;(err as any).code = 'DATABASE_UNAVAILABLE'
    throw err
  }

  if (consumed.count !== 1) {
    throw new Error('Transaction was consumed concurrently')
  }

  const identity = await client.exchangeAndVerify({
    code: options.code,
    codeVerifier: transaction.codeVerifier!,
    nonce: transaction.nonce!
  })

  if (!identity.emailVerified) {
    throw new Error('Google account email must be verified')
  }

  return { identity, returnPath: transaction.returnPath }
}

export async function linkGoogleAccount(userId: string, providerSubject: string, email: string, ipAddress: string) {
  await enforceAuthenticationBlock({
    email,
    ipAddress,
    route: '/link-google'
  })

  // Check if provider subject is already linked to ANY user
  const existingCredential = await prisma.externalIdentity.findUnique({
    where: {
      provider_providerSubject: {
        provider: 'GOOGLE',
        providerSubject
      }
    }
  })

  if (existingCredential && existingCredential.userId !== userId) {
    throw new Error('Google account is already linked to a different user.')
  }

  if (!existingCredential) {
    await prisma.externalIdentity.create({
      data: {
        provider: 'GOOGLE',
        providerSubject,
        userId,
        emailAtLinkTime: email
      }
    })
  }
}

export async function processGoogleLogin(providerSubject: string, email: string) {
  let extId
  try {
    extId = await prisma.externalIdentity.findUnique({
      where: {
        provider_providerSubject: {
          provider: 'google',
          providerSubject
        }
      },
      include: { user: true }
    })
  } catch (error) {
    const err = new Error('DATABASE_UNAVAILABLE')
    ;(err as any).code = 'DATABASE_UNAVAILABLE'
    throw err
  }

  if (extId) {
    await prisma.externalIdentity.update({
      where: { id: extId.id },
      data: { lastAuthenticatedAt: new Date() }
    })
    return extId.user
  }

  const existingUser = await prisma.user.findUnique({ where: { email } })
  if (existingUser) {
    throw new Error('OIDC_EMAIL_EXISTS_REQUIRES_LINKING')
  }

  throw new Error('OIDC_NO_ACCOUNT_FOUND_REQUIRES_REGISTRATION')
}
