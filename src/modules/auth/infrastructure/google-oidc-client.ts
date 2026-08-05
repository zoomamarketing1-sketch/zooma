import { OAuth2Client } from 'google-auth-library'
import { ServerEnv } from '@/lib/env/server-env'

export type GoogleAuthorizationInput = {
  state: string
  nonce: string
  codeChallenge: string
  redirectUri?: string // Ignored internally, kept for type compatibility
}

export type GoogleAuthorizationRequest = {
  url: string
}

export type GoogleCallbackInput = {
  code: string
  codeVerifier: string
  nonce: string
  redirectUri?: string // Ignored internally
}

export type VerifiedGoogleIdentity = {
  email: string
  providerSubject: string
  emailVerified: boolean
}

export interface GoogleOidcClient {
  createAuthorizationRequest(input: GoogleAuthorizationInput): Promise<GoogleAuthorizationRequest>
  exchangeAndVerify(input: GoogleCallbackInput): Promise<VerifiedGoogleIdentity>
}

// Real Implementation
export class RealGoogleOidcClient implements GoogleOidcClient {
  private client: OAuth2Client
  private redirectUri: string

  constructor() {
    const clientId = ServerEnv.GOOGLE_CLIENT_ID
    const clientSecret = ServerEnv.GOOGLE_CLIENT_SECRET
    const redirectUri = ServerEnv.GOOGLE_REDIRECT_URI
    
    if (!clientId || !clientSecret || !redirectUri) {
      const err = new Error('SYSTEM_CONFIGURATION_ERROR: Missing Google credentials while GOOGLE_AUTH_ENABLED is true')
      ;(err as any).code = 'SYSTEM_CONFIGURATION_ERROR'
      throw err
    }
    
    this.client = new OAuth2Client(clientId, clientSecret)
    this.redirectUri = redirectUri
  }

  async createAuthorizationRequest(input: GoogleAuthorizationInput): Promise<GoogleAuthorizationRequest> {
    const url = this.client.generateAuthUrl({
      access_type: 'offline',
      scope: ['openid', 'email', 'profile'],
      redirect_uri: this.redirectUri,
      state: input.state,
      nonce: input.nonce,
      include_granted_scopes: true,
      code_challenge: input.codeChallenge,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      code_challenge_method: 'S256' as any,
    })
    return { url }
  }

  async exchangeAndVerify(input: GoogleCallbackInput): Promise<VerifiedGoogleIdentity> {
    const { tokens } = await this.client.getToken({
      code: input.code,
      redirect_uri: this.redirectUri,
      codeVerifier: input.codeVerifier,
    })

    if (!tokens.id_token) {
      throw new Error('No ID token received from Google')
    }

    const ticket = await this.client.verifyIdToken({
      idToken: tokens.id_token,
      audience: ServerEnv.GOOGLE_CLIENT_ID,
    })

    const payload = ticket.getPayload()
    if (!payload) throw new Error('Invalid Google ID token payload')
    if (payload.nonce !== input.nonce) throw new Error('Nonce mismatch')

    return {
      email: payload.email!,
      providerSubject: payload.sub,
      emailVerified: payload.email_verified || false,
    }
  }
}

// Global Provider for Real Contexts
export class TestGoogleOidcClient implements GoogleOidcClient {
  async createAuthorizationRequest(input: GoogleAuthorizationInput): Promise<GoogleAuthorizationRequest> {
    return { url: `https://test-google-auth.local/auth?state=${input.state}` }
  }

  async exchangeAndVerify(input: GoogleCallbackInput): Promise<VerifiedGoogleIdentity> {
    if (input.code === 'invalid_code') throw new Error('Invalid code')
    if (input.nonce === 'wrong_nonce') throw new Error('Nonce mismatch')
    return {
      email: 'test_google_user@zooma.local',
      providerSubject: 'test_google_sub_123',
      emailVerified: true,
    }
  }
}

export function getGoogleOidcClient(): GoogleOidcClient {
  if (process.env.APP_ENV === 'test') {
    throw new Error('Test environment MUST inject a TestGoogleOidcClient explicitly')
  }

  if (!ServerEnv.GOOGLE_AUTH_ENABLED) {
    const err = new Error('GOOGLE_AUTH_DISABLED')
    ;(err as any).code = 'GOOGLE_AUTH_DISABLED'
    throw err
  }

  return new RealGoogleOidcClient()
}
