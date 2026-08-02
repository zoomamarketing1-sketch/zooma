import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

describe('Mail Provider Configuration', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it('Production throws configuration error if email providers are missing', async () => {
    vi.stubEnv('APP_ENV', 'production')
    delete process.env.SMTP_URL
    delete process.env.RESEND_API_KEY
    delete process.env.EMAIL_PROVIDER
    
    const { getMailProvider } = await import('@/modules/notifications/infrastructure/mail')
    expect(() => getMailProvider()).toThrow(/PRODUCTION_CONFIGURATION_ERROR/)
  })

  it('Production initializes ResendEmailProvider if EMAIL_PROVIDER is resend', async () => {
    vi.stubEnv('APP_ENV', 'production')
    vi.stubEnv('EMAIL_PROVIDER', 'resend')
    vi.stubEnv('RESEND_API_KEY', 're_123456')
    vi.stubEnv('RESEND_FROM_EMAIL', 'test@zooma.local')
    
    const { getMailProvider } = await import('@/modules/notifications/infrastructure/mail')
    
    expect(getMailProvider().constructor.name).toBe('ResendEmailProvider')
  })

  it('DevelopmentMailProvider logs if ENABLE_DEV_MAGIC_LINK_LOG is true in development', async () => {
    vi.stubEnv('APP_ENV', 'development')
    process.env.ENABLE_DEV_MAGIC_LINK_LOG = 'true'
    
    const writeSpy = vi.spyOn(process.stdout, 'write').mockImplementation(() => true)
    
    const { getMailProvider } = await import('@/modules/notifications/infrastructure/mail')
    const mailProvider = getMailProvider()
    expect(mailProvider.constructor.name).toBe('DevelopmentMailProvider')

    await mailProvider.sendMagicLink('test@zooma.local', 'token123')
    
    expect(writeSpy).toHaveBeenCalledWith(expect.stringContaining('token123'))
  })

  it('DevelopmentMailProvider does NOT log if ENABLE_DEV_MAGIC_LINK_LOG is missing', async () => {
    vi.stubEnv('APP_ENV', 'development')
    delete process.env.ENABLE_DEV_MAGIC_LINK_LOG
    
    const writeSpy = vi.spyOn(process.stdout, 'write').mockImplementation(() => true)
    
    const { getMailProvider } = await import('@/modules/notifications/infrastructure/mail')
    const mailProvider = getMailProvider()
    expect(mailProvider.constructor.name).toBe('DevelopmentMailProvider')

    await mailProvider.sendMagicLink('test@zooma.local', 'token123')
    
    expect(writeSpy).not.toHaveBeenCalled()
  })
})
