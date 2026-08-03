export const ServerEnv = {
  get GOOGLE_AUTH_ENABLED() { return process.env.GOOGLE_AUTH_ENABLED === 'true' },
  get GOOGLE_CLIENT_ID() { return process.env.GOOGLE_CLIENT_ID },
  get GOOGLE_CLIENT_SECRET() { return process.env.GOOGLE_CLIENT_SECRET },
  get GOOGLE_REDIRECT_URI() { return process.env.GOOGLE_REDIRECT_URI },

  get RATE_LIMIT_PROVIDER() { return process.env.RATE_LIMIT_PROVIDER },
  get UPSTASH_REDIS_REST_URL() { return process.env.UPSTASH_REDIS_REST_URL },
  get UPSTASH_REDIS_REST_TOKEN() { return process.env.UPSTASH_REDIS_REST_TOKEN },
  get RATE_LIMIT_KEY_PEPPER() { return process.env.RATE_LIMIT_KEY_PEPPER },

  get EMAIL_PROVIDER() { return process.env.EMAIL_PROVIDER },
  get RESEND_API_KEY() { return process.env.RESEND_API_KEY },
  get RESEND_FROM_EMAIL() { return process.env.RESEND_FROM_EMAIL },

  get OUTBOX_ENCRYPTION_KEY() { return process.env.OUTBOX_ENCRYPTION_KEY },
  get OUTBOX_ENCRYPTION_KEY_VERSION() { return process.env.OUTBOX_ENCRYPTION_KEY_VERSION },
}
