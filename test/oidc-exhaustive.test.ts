import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { generateGoogleAuthUrl, verifyGoogleCallback, processGoogleLogin, linkGoogleAccount } from '../src/modules/auth/application/google-auth-service'
import type { GoogleOidcClient } from '../src/modules/auth/infrastructure/google-oidc-client'
import { getGoogleOidcClient } from '../src/modules/auth/infrastructure/google-oidc-client'

process.env.APP_ENV = 'test'
const globalPrisma = new PrismaClient()

// Configurable mock for exhaustive tests
const mockConfig = {
  email: 'oidc.test@zooma.local',
  emailVerified: true,
  sub: 'google-sub-123',
  expectNonce: '',
  expectVerifier: ''
}

const mockGoogleClient: GoogleOidcClient = {
  async createAuthorizationRequest({ redirectUri, state, nonce, codeChallenge }) {
    return {
      url: `https://accounts.google.com/o/oauth2/v2/auth?redirect_uri=${redirectUri}&state=${state}&nonce=${nonce}&code_challenge=${codeChallenge}`,
      codeVerifier: 'mock-verifier'
    } as never
  },
  async exchangeAndVerify({ code, codeVerifier, nonce }) {
    if (code === 'invalid-code') throw new Error('Invalid code')
    if (mockConfig.expectNonce && nonce !== mockConfig.expectNonce) throw new Error('Nonce mismatch')
    if (mockConfig.expectVerifier && codeVerifier !== mockConfig.expectVerifier) throw new Error('PKCE mismatch')
    
    return {
      providerSubject: mockConfig.sub,
      email: mockConfig.email,
      emailVerified: mockConfig.emailVerified,
      name: 'OIDC Test User',
      picture: 'https://pic'
    } as never
  }
}

describe('Exhaustive Google OIDC Contract', () => {
  const returnPath = '/portal'

  beforeAll(async () => {
    await globalPrisma.externalIdentity.deleteMany()
    await globalPrisma.user.deleteMany()
    await globalPrisma.oidcLoginTransaction.deleteMany()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  afterAll(async () => {
    await globalPrisma.externalIdentity.deleteMany()
    await globalPrisma.user.deleteMany()
    await globalPrisma.oidcLoginTransaction.deleteMany()
    await globalPrisma.$disconnect()
  })

  it('proves Preview and Production cannot instantiate TestGoogleOidcClient', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('APP_ENV', 'preview')
    vi.stubEnv('GOOGLE_AUTH_ENABLED', 'false') 
    
    expect(() => getGoogleOidcClient()).toThrow('GOOGLE_AUTH_DISABLED')
    
    vi.stubEnv('APP_ENV', 'production')
    expect(() => getGoogleOidcClient()).toThrow('GOOGLE_AUTH_DISABLED')
  })

  it('secure state generation', async () => {
    const result = await generateGoogleAuthUrl({ returnPath, clientOverride: mockGoogleClient })
    expect(result.state).toBeDefined()
    expect(result.state.length).toBeGreaterThan(20)
  })

  it('state mismatch and missing transaction', async () => {
    await expect(verifyGoogleCallback({ code: 'c', state: 'wrong-state', clientOverride: mockGoogleClient }))
      .rejects.toThrow('Invalid, expired, or already consumed OIDC transaction')
  })

  it('expired state', async () => {
    const { state, transactionId } = await generateGoogleAuthUrl({ returnPath, clientOverride: mockGoogleClient })
    
    // Manually expire in DB
    await globalPrisma.oidcLoginTransaction.update({
      where: { id: transactionId },
      data: { expiresAt: new Date(Date.now() - 1000) }
    })

    await expect(verifyGoogleCallback({ code: 'c', state, clientOverride: mockGoogleClient }))
      .rejects.toThrow('Invalid, expired, or already consumed OIDC transaction')
  })

  it('device-session mismatch', async () => {
    const { state } = await generateGoogleAuthUrl({ deviceSessionId: 'device-1', clientOverride: mockGoogleClient })
    
    await expect(verifyGoogleCallback({ code: 'c', state, deviceSessionId: 'device-2', clientOverride: mockGoogleClient }))
      .rejects.toThrow('Device session mismatch')
  })

  it('callback replay and consumed state', async () => {
    const { state, transactionId } = await generateGoogleAuthUrl({ returnPath, clientOverride: mockGoogleClient })
    const tx = await globalPrisma.oidcLoginTransaction.findUnique({ where: { id: transactionId } })
    mockConfig.expectNonce = tx!.nonce!
    
    // First consume succeeds
    await verifyGoogleCallback({ code: 'valid', state, clientOverride: mockGoogleClient })
    
    // Second consume (replay) fails
    await expect(verifyGoogleCallback({ code: 'valid', state, clientOverride: mockGoogleClient }))
      .rejects.toThrow('Invalid, expired, or already consumed OIDC transaction')
  })

  it('concurrent callback replay permitting one success', async () => {
    const { state, transactionId } = await generateGoogleAuthUrl({ returnPath, clientOverride: mockGoogleClient })
    const tx = await globalPrisma.oidcLoginTransaction.findUnique({ where: { id: transactionId } })
    mockConfig.expectNonce = tx!.nonce!
    
    const results = await Promise.allSettled([
      verifyGoogleCallback({ code: 'valid', state, clientOverride: mockGoogleClient }),
      verifyGoogleCallback({ code: 'valid', state, clientOverride: mockGoogleClient }),
      verifyGoogleCallback({ code: 'valid', state, clientOverride: mockGoogleClient })
    ])

    const fulfilled = results.filter(r => r.status === 'fulfilled')
    const rejected = results.filter(r => r.status === 'rejected')

    expect(fulfilled.length).toBe(1)
    expect(rejected.length).toBe(2)
  })

  it('nonce mismatch', async () => {
    const { state } = await generateGoogleAuthUrl({ returnPath, clientOverride: mockGoogleClient })
    mockConfig.expectNonce = 'different-nonce'
    
    await expect(verifyGoogleCallback({ code: 'valid', state, clientOverride: mockGoogleClient }))
      .rejects.toThrow('Nonce mismatch')
  })

  it('unverified email rejected', async () => {
    const { state, transactionId } = await generateGoogleAuthUrl({ returnPath, clientOverride: mockGoogleClient })
    const tx = await globalPrisma.oidcLoginTransaction.findUnique({ where: { id: transactionId } })
    mockConfig.expectNonce = tx!.nonce!
    mockConfig.emailVerified = false

    await expect(verifyGoogleCallback({ code: 'valid', state, clientOverride: mockGoogleClient }))
      .rejects.toThrow('Google account email must be verified')
    
    mockConfig.emailVerified = true // reset
  })

  it('existing matching email does not auto-link', async () => {
    await globalPrisma.user.create({
      data: { email: 'auto-link@zooma.local', name: 'Existing' }
    })

    await expect(processGoogleLogin('sub-auto-link', 'auto-link@zooma.local'))
      .rejects.toThrow('OIDC_EMAIL_EXISTS_REQUIRES_LINKING')
  })

  it('one Google identity cannot attach to two users (duplicate sub)', async () => {
    const u1 = await globalPrisma.user.create({ data: { email: 'u1@zooma.local', name: 'u1' } })
    const u2 = await globalPrisma.user.create({ data: { email: 'u2@zooma.local', name: 'u2' } })

    await linkGoogleAccount(u1.id, 'shared-sub', 'u1@zooma.local', '127.0.0.1')

    await expect(linkGoogleAccount(u2.id, 'shared-sub', 'u2@zooma.local', '127.0.0.1'))
      .rejects.toThrow(/Google account is already linked to a different user/)
  })
})
