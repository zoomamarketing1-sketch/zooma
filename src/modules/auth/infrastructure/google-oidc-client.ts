import { OAuth2Client } from 'google-auth-library'

export type GoogleAuthorizationInput = {
  redirectUri: string
  state: string
  nonce: string
  codeChallenge: string
}

export type GoogleAuthorizationRequest = {
  url: string
}

export type GoogleCallbackInput = {
  code: string
  redirectUri: string
  codeVerifier: string
  nonce: string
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

  constructor() {
    const clientId = process.env.GOOGLE_CLIENT_ID
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET
    
    if (!clientId || !clientSecret) {
      throw new Error('SYSTEM_CONFIGURATION_ERROR: Missing Google credentials while GOOGLE_AUTH_ENABLED is true')
    }
    
    this.client = new OAuth2Client(clientId, clientSecret)
  }

  async createAuthorizationRequest(input: GoogleAuthorizationInput): Promise<GoogleAuthorizationRequest> {
    const url = this.client.generateAuthUrl({
      access_type: 'offline',
      scope: ['openid', 'email', 'profile'],
      redirect_uri: input.redirectUri,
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
      redirect_uri: input.redirectUri,
      codeVerifier: input.codeVerifier,
    })

    if (!tokens.id_token) {
      throw new Error('No ID token received from Google')
    }

    const ticket = await this.client.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID,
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
// Test environments should explicitly override this if needed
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

export function getGoogleOidcClient(): GoogleOidcClient | null {
  if (process.env.APP_ENV === 'test') {
    throw new Error('Test environment MUST inject a TestGoogleOidcClient explicitly')
  }

  if (process.env.GOOGLE_AUTH_ENABLED !== 'true') {
    return null
  }

  return new RealGoogleOidcClient()
}
