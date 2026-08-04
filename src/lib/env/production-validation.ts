import { StorageProvider } from '@/modules/files/infrastructure/storage'
import { createRateLimiter } from '@/lib/security/rate-limit'
import { MailProvider } from '@/modules/notifications/infrastructure/mail'

export function validateProductionEnvironment(
  storage: StorageProvider,
  mailProvider: MailProvider
) {
  const env = process.env.APP_ENV || process.env.NODE_ENV
  if (env !== 'production' && env !== 'preview') {
    return // Only validate in production or preview
  }
  const errors: string[] = []

  // 1. Validate Storage
  if (storage.constructor.name === 'LocalFsStorageProvider') {
    errors.push('Production cannot use LocalFsStorageProvider. Set up S3/R2.')
  }
  if (storage.constructor.name === 'InMemoryStorageProvider') {
    errors.push('Production cannot use InMemoryStorageProvider. Set up S3/R2.')
  }

  // 2. Validate Rate Limiting
  const rateLimiter = createRateLimiter()
  if (rateLimiter.constructor.name === 'InMemoryRateLimiter') {
    errors.push('Production cannot use InMemoryRateLimiter. Set up Upstash Redis.')
  }
  if (process.env.RATE_LIMIT_PROVIDER !== 'upstash') {
    errors.push('RATE_LIMIT_PROVIDER must be "upstash" in production.')
  }

  // 3. Validate Email
  if (mailProvider.constructor.name === 'DevelopmentMailProvider') {
    errors.push('Production cannot use DevelopmentMailProvider. Set up Resend.')
  }
  if (mailProvider.constructor.name === 'TestMailProvider') {
    errors.push('Production cannot use TestMailProvider. Set up Resend.')
  }
  if (process.env.EMAIL_PROVIDER !== 'resend') {
    errors.push('EMAIL_PROVIDER must be "resend" in production.')
  }

  // 4. Validate Secrets
  if (!process.env.ZOOMA_INTERNAL_TENANT_ID) {
    errors.push('ZOOMA_INTERNAL_TENANT_ID is missing.')
  }
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32 || process.env.SESSION_SECRET === 'super_secret_session_key_replace_me_in_production') {
    errors.push('SESSION_SECRET is missing, too short (min 32), or using development default.')
  }
  if (!process.env.MAGIC_LINK_SECRET || process.env.MAGIC_LINK_SECRET.length < 32 || process.env.MAGIC_LINK_SECRET === 'super_secret_magic_link_key_replace_me_in_production') {
    errors.push('MAGIC_LINK_SECRET is missing, too short (min 32), or using development default.')
  }
  if (!process.env.MFA_ENCRYPTION_KEY || process.env.MFA_ENCRYPTION_KEY.length < 32) {
    errors.push('MFA_ENCRYPTION_KEY is missing or too short.')
  }

  // 5. App URL and TLS
  if (!process.env.NEXT_PUBLIC_APP_URL || !process.env.NEXT_PUBLIC_APP_URL.startsWith('https://')) {
    if (process.env.NEXT_PUBLIC_APP_URL?.includes('localhost')) {
        // Exception for local staging testing, but technically strict prod needs https
        // Let's enforce https unless bypass is explicitly set, wait, user said "HTTP application URL" must fail.
        errors.push('NEXT_PUBLIC_APP_URL must be an https:// URL in production.')
    } else {
        errors.push('NEXT_PUBLIC_APP_URL must be an https:// URL in production.')
    }
  }

  // 6. Config checks
  if (process.env.ENABLE_DEBUG_LOGGING === 'true') {
    errors.push('Debug logging must be disabled in production.')
  }

  if (errors.length > 0) {
    throw new Error(`PRODUCTION ENVIRONMENT VALIDATION FAILED:\n- ${errors.join('\n- ')}`)
  }
}
