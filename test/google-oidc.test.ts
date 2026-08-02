import { describe, it, expect, beforeEach } from 'vitest'
import { RealGoogleOidcClient, TestGoogleOidcClient, getGoogleOidcClient } from '../src/modules/auth/infrastructure/google-oidc-client'

describe('Google OIDC Contract', () => {
  const originalEnv = { ...process.env }

  beforeEach(() => {
    process.env = { ...originalEnv }
  })

  describe('Initialization', () => {
    it('throws if APP_ENV is test to enforce explicit mock injection', () => {
      process.env.APP_ENV = 'test'
      process.env.GOOGLE_AUTH_ENABLED = 'true'
      expect(() => getGoogleOidcClient()).toThrow('Test environment MUST inject a TestGoogleOidcClient explicitly')
    })

    it('returns null if GOOGLE_AUTH_ENABLED is false', () => {
      process.env.APP_ENV = 'development'
      process.env.GOOGLE_AUTH_ENABLED = 'false'
      const client = getGoogleOidcClient()
      expect(client).toBeNull()
    })

    it('throws if GOOGLE_AUTH_ENABLED is true but credentials are missing', () => {
      process.env.APP_ENV = 'development'
      process.env.GOOGLE_AUTH_ENABLED = 'true'
      delete process.env.GOOGLE_CLIENT_ID
      delete process.env.GOOGLE_CLIENT_SECRET
      
      expect(() => new RealGoogleOidcClient()).toThrow('SYSTEM_CONFIGURATION_ERROR: Missing Google credentials while GOOGLE_AUTH_ENABLED is true')
    })
    
    it('instantiates RealGoogleOidcClient when properly configured', () => {
      process.env.APP_ENV = 'development'
      process.env.GOOGLE_AUTH_ENABLED = 'true'
      process.env.GOOGLE_CLIENT_ID = 'test-id'
      process.env.GOOGLE_CLIENT_SECRET = 'test-secret'
      
      const client = getGoogleOidcClient()
      expect(client).toBeInstanceOf(RealGoogleOidcClient)
    })
  })

  describe('TestGoogleOidcClient', () => {
    it('creates a deterministic authorization request', async () => {
      const client = new TestGoogleOidcClient()
      const req = await client.createAuthorizationRequest({
        redirectUri: 'http://localhost/cb',
        state: 'state123',
        nonce: 'nonce123',
        codeChallenge: 'challenge'
      })
      expect(req.url).toBe('https://test-google-auth.local/auth?state=state123')
    })

    it('verifies valid codes and nonces', async () => {
      const client = new TestGoogleOidcClient()
      const identity = await client.exchangeAndVerify({
        code: 'valid_code',
        redirectUri: 'http://localhost/cb',
        codeVerifier: 'verifier',
        nonce: 'valid_nonce'
      })
      
      expect(identity.email).toBe('test_google_user@zooma.local')
      expect(identity.emailVerified).toBe(true)
    })

    it('throws on invalid code', async () => {
      const client = new TestGoogleOidcClient()
      await expect(client.exchangeAndVerify({
        code: 'invalid_code',
        redirectUri: 'http://localhost/cb',
        codeVerifier: 'verifier',
        nonce: 'valid_nonce'
      })).rejects.toThrow('Invalid code')
    })

    it('throws on nonce mismatch', async () => {
      const client = new TestGoogleOidcClient()
      await expect(client.exchangeAndVerify({
        code: 'valid_code',
        redirectUri: 'http://localhost/cb',
        codeVerifier: 'verifier',
        nonce: 'wrong_nonce'
      })).rejects.toThrow('Nonce mismatch')
    })
  })
})
