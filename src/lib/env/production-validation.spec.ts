import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { EmailSendInput, EmailSendResult } from '@/modules/notifications/infrastructure/mail'
import { validateProductionEnvironment } from './production-validation'
import { StorageProvider } from '@/modules/files/infrastructure/storage'
import { RateLimiter } from '@/lib/security/rate-limit'
import { MailProvider } from '@/modules/notifications/infrastructure/mail'

// Mocks
class LocalFsStorageProvider implements StorageProvider {
  async upload(_key: string, _body: Buffer, _mimeType: string) {}
  async getDownloadUrl(_key: string) { return '' }
  async getSignedDownloadUrl(_key: string, _expiresIn?: number) { return '' }
  async getSignedUploadUrl(_key: string, _contentType: string, _expiresIn?: number) { return '' }
  async download(_key: string) { return { body: Buffer.from(''), mimeType: 'application/octet-stream' } }
  async delete(_key: string) {}
  async getObjectContent(_key: string) { return Buffer.from('') }
  async listObjects(_prefix: string) { return [] }
  getStoragePath() { return '' }
}
class S3StorageProvider implements StorageProvider {
  async upload(_key: string, _body: Buffer, _mimeType: string) {}
  async getDownloadUrl(_key: string) { return '' }
  async getSignedDownloadUrl(_key: string, _expiresIn?: number) { return '' }
  async getSignedUploadUrl(_key: string, _contentType: string, _expiresIn?: number) { return '' }
  async download(_key: string) { return { body: Buffer.from(''), mimeType: 'application/octet-stream' } }
  async delete(_key: string) {}
  async getObjectContent(_key: string) { return Buffer.from('') }
  async listObjects(_prefix: string) { return [] }
  getStoragePath() { return '' }
}

class InMemoryRateLimiter implements RateLimiter {
  async check() { return { allowed: true, remaining: 9, resetTime: new Date() } }
}
class UpstashRateLimiter implements RateLimiter {
  async check() { return { allowed: true, remaining: 9, resetTime: new Date() } }
}

class DevelopmentMailProvider implements MailProvider {
  async sendMagicLink(_email: string, _token: string) {}
  async sendOtp(_email: string, _otp: string) {}
  async send(_input: EmailSendInput): Promise<EmailSendResult> { return { messageId: 'test' } }
}
class TestMailProvider implements MailProvider {
  async sendMagicLink(_email: string, _token: string) {}
  async sendOtp(_email: string, _otp: string) {}
  async send(_input: EmailSendInput): Promise<EmailSendResult> { return { messageId: 'test' } }
}
class ResendMailProvider implements MailProvider {
  async sendMagicLink(_email: string, _token: string) {}
  async sendOtp(_email: string, _otp: string) {}
  async send(_input: EmailSendInput): Promise<EmailSendResult> { return { messageId: 'test' } }
}

describe('Production Environment Validation', () => {
  const originalEnv = process.env

  beforeEach(() => {
    vi.resetModules()
    process.env = { ...originalEnv, NODE_ENV: 'production', APP_ENV: 'production' }
  })

  afterEach(() => {
    process.env = originalEnv
  })

  const getValidEnv = () => {
    process.env.ZOOMA_INTERNAL_TENANT_ID = 'internal-id'
    process.env.SESSION_SECRET = 'a'.repeat(32)
    process.env.MAGIC_LINK_SECRET = 'b'.repeat(32)
    process.env.MFA_ENCRYPTION_KEY = 'c'.repeat(32)
    process.env.NEXT_PUBLIC_APP_URL = 'https://zooma.production'
    process.env.RATE_LIMIT_PROVIDER = 'upstash'
    process.env.EMAIL_PROVIDER = 'resend'
  }

  it('passes when all constraints are met in production', () => {
    getValidEnv()
    expect(() => validateProductionEnvironment(
      new S3StorageProvider() as any /* eslint-disable-line @typescript-eslint/no-explicit-any */,
      new UpstashRateLimiter() as any /* eslint-disable-line @typescript-eslint/no-explicit-any */,
      new ResendMailProvider() as any /* eslint-disable-line @typescript-eslint/no-explicit-any */
    )).not.toThrow()
  })

  it('fails if LocalFsStorageProvider is used', () => {
    getValidEnv()
    expect(() => validateProductionEnvironment(
      new LocalFsStorageProvider() as any /* eslint-disable-line @typescript-eslint/no-explicit-any */,
      new UpstashRateLimiter() as any /* eslint-disable-line @typescript-eslint/no-explicit-any */,
      new ResendMailProvider() as any /* eslint-disable-line @typescript-eslint/no-explicit-any */
    )).toThrow(/Production cannot use LocalFsStorageProvider/)
  })

  it('fails if InMemoryRateLimiter is used', () => {
    getValidEnv()
    expect(() => validateProductionEnvironment(
      new S3StorageProvider() as any /* eslint-disable-line @typescript-eslint/no-explicit-any */,
      new InMemoryRateLimiter() as any /* eslint-disable-line @typescript-eslint/no-explicit-any */,
      new ResendMailProvider() as any /* eslint-disable-line @typescript-eslint/no-explicit-any */
    )).toThrow(/Production cannot use InMemoryRateLimiter/)
  })

  it('fails if DevelopmentMailProvider is used', () => {
    getValidEnv()
    expect(() => validateProductionEnvironment(
      new S3StorageProvider() as any /* eslint-disable-line @typescript-eslint/no-explicit-any */,
      new UpstashRateLimiter() as any /* eslint-disable-line @typescript-eslint/no-explicit-any */,
      new DevelopmentMailProvider() as any /* eslint-disable-line @typescript-eslint/no-explicit-any */
    )).toThrow(/Production cannot use DevelopmentMailProvider/)
  })

  it('fails if HTTP app url is used', () => {
    getValidEnv()
    process.env.NEXT_PUBLIC_APP_URL = 'http://zooma.production'
    expect(() => validateProductionEnvironment(
      new S3StorageProvider() as any /* eslint-disable-line @typescript-eslint/no-explicit-any */,
      new UpstashRateLimiter() as any /* eslint-disable-line @typescript-eslint/no-explicit-any */,
      new ResendMailProvider() as any /* eslint-disable-line @typescript-eslint/no-explicit-any */
    )).toThrow(/NEXT_PUBLIC_APP_URL must be an https:\/\//)
  })

  it('fails if weak secrets are used', () => {
    getValidEnv()
    process.env.SESSION_SECRET = 'weak'
    expect(() => validateProductionEnvironment(
      new S3StorageProvider() as any /* eslint-disable-line @typescript-eslint/no-explicit-any */,
      new UpstashRateLimiter() as any /* eslint-disable-line @typescript-eslint/no-explicit-any */,
      new ResendMailProvider() as any /* eslint-disable-line @typescript-eslint/no-explicit-any */
    )).toThrow(/SESSION_SECRET is missing, too short/)
  })
})
