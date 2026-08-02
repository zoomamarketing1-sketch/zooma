import { describe, it, expect } from 'vitest'
import { redactObject } from '../src/lib/logging/redact'

describe('Logging Redaction', () => {
  it('redacts sensitive keys', () => {
    const input = {
      user: 'test',
      password: 'MySecretPassword123!',
      passwordConfirmation: 'MySecretPassword123!',
      otp: '123456',
      otpDigest: 'abc123def456',
      sessionToken: 'xyz',
      nested: {
        accessToken: 'google-token',
        encryptedPayload: 'aes-256-gcm-cipher',
        safeData: 'hello'
      }
    }

    const result = redactObject(input) as unknown as typeof input

    expect(result.password).toBe('[REDACTED]')
    expect(result.passwordConfirmation).toBe('[REDACTED]')
    expect(result.otp).toBe('[REDACTED]')
    expect(result.otpDigest).toBe('[REDACTED]')
    expect(result.sessionToken).toBe('[REDACTED]')
    expect(result.nested.accessToken).toBe('[REDACTED]')
    expect(result.nested.encryptedPayload).toBe('[REDACTED]')
    expect(result.user).toBe('test')
    expect(result.nested.safeData).toBe('hello')
  })
})
