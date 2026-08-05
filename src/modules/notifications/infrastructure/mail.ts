import { Resend } from 'resend'
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'

export interface EmailSendInput {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  idempotencyKey?: string;
}

export interface EmailSendResult {
  messageId?: string;
  error?: string;
}

export interface MailProvider {
  send(input: EmailSendInput): Promise<EmailSendResult>;
  sendMagicLink(email: string, rawToken: string): Promise<void>;
  sendOtp(email: string, otp: string): Promise<void>;
}

export class TestMailProvider implements MailProvider {
  async send(input: EmailSendInput): Promise<EmailSendResult> {
    const toEmail = Array.isArray(input.to) ? input.to[0] : input.to;
    const match = input.html.match(/OTP is ([a-zA-Z0-9]+)/) || 
                  input.html.match(/هو:\s*([a-zA-Z0-9]+)/) ||
                  input.html.match(/([0-9]{6})/);
    if (match && toEmail) {
      await this.sendOtp(toEmail, match[1]).catch(() => {});
    }
    return { messageId: 'test-message-id-' + Date.now() };
  }
  
  async sendMagicLink(_email: string, _rawToken: string): Promise<void> {
    // No-op for tests. Predictable, deterministic.
  }
  
  async sendOtp(email: string, otp: string): Promise<void> {
    if (process.env.APP_ENV !== 'test') return

    const runId = process.env.TEST_RUN_ID
    const workerId = process.env.TEST_WORKER_ID
    if (!runId || !workerId) {
      throw new Error("TEST_CONFIGURATION_ERROR: TEST_RUN_ID and TEST_WORKER_ID must be set in APP_ENV=test")
    }

    const secret = process.env.OTP_SECRET || 'fallback_secret'
    const recipientHmac = crypto.createHmac('sha256', secret).update(email.toLowerCase().trim()).digest('hex')
    const messageId = crypto.randomUUID()
    
    const record = {
      messageId,
      runId,
      workerId,
      recipientHmac,
      otp,
      createdAt: new Date().toISOString()
    }

    const baseDir = path.join(process.cwd(), '.storage', 'test-mail', runId, workerId)
    fs.mkdirSync(baseDir, { recursive: true })
    try {
      fs.chmodSync(baseDir, 0o700)
    } catch (_e) {
      // Permission setting might fail on some OS, tests will handle it if required
    }

    const tempPath = path.join(baseDir, `${messageId}.tmp`)
    const finalPath = path.join(baseDir, `${messageId}.json`)

    fs.writeFileSync(tempPath, JSON.stringify(record), { mode: 0o600 })
    fs.renameSync(tempPath, finalPath)
  }
}

export class DevelopmentMailProvider implements MailProvider {
  constructor() {
    if (process.env.NODE_ENV === "production") {
      throw new Error("PRODUCTION_CONFIGURATION_ERROR: DevelopmentMailProvider cannot be used in production.")
    }
  }

  async send(input: EmailSendInput): Promise<EmailSendResult> {
    process.stdout.write(`\n[DEV_MAIL_PROVIDER] Email to ${input.to}: ${input.subject}\n`)
    return { messageId: 'dev-message-id-' + Date.now() };
  }

  async sendMagicLink(email: string, rawToken: string): Promise<void> {
    if (process.env.ENABLE_DEV_MAGIC_LINK_LOG === "true") {
      // Intentionally decoupled from the structured application logger
      process.stdout.write(`\n[DEV_MAIL_PROVIDER] Magic Link sent to ${email} with token: ${rawToken}\n`)
    }
  }

  async sendOtp(email: string, otp: string): Promise<void> {
    // Intentionally decoupled from the structured application logger
    process.stdout.write(`\n[DEV_OTP] OTP for ${email}: ${otp}\n`)
  }
}

export class ResendEmailProvider implements MailProvider {
  private resend: Resend
  private fromEmail: string
  private appOrigin: string

  constructor() {
    if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) {
      throw new Error("PRODUCTION_CONFIGURATION_ERROR: RESEND_API_KEY and RESEND_FROM_EMAIL are required.")
    }
    this.resend = new Resend(process.env.RESEND_API_KEY)
    this.fromEmail = process.env.RESEND_FROM_EMAIL
    this.appOrigin = process.env.NEXT_PUBLIC_APP_URL || 'https://zooma.io'
  }

  async send(input: EmailSendInput): Promise<EmailSendResult> {
    try {
      const result = await this.resend.emails.send({
        from: this.fromEmail,
        to: input.to,
        subject: input.subject,
        html: input.html,
        text: input.text,
        headers: input.idempotencyKey ? { 'Idempotency-Key': input.idempotencyKey } : undefined
      });
      if (result.error) {
        return { error: result.error.message };
      }
      return { messageId: result.data?.id };
    } catch (e: unknown) {
      return { error: (e as Error)?.message || 'Unknown provider error' };
    }
  }

  async sendMagicLink(email: string, rawToken: string): Promise<void> {
    try {
      const magicLink = `${this.appOrigin}/api/auth/verify?token=${encodeURIComponent(rawToken)}`
      const idempotencyKey = crypto.createHash('sha256').update(`magic-link-${email}-${Date.now()}`).digest('hex')

      const result = await this.resend.emails.send({
        from: this.fromEmail,
        to: email,
        subject: 'تسجيل الدخول إلى ZOOMA',
        html: `
          <div dir="rtl" style="font-family: Arial, sans-serif; text-align: right; padding: 20px;">
            <h2 style="color: #4a5568;">تسجيل الدخول إلى حسابك</h2>
            <p>مرحباً،</p>
            <p>لقد طلبت تسجيل الدخول إلى منصة ZOOMA. الرجاء النقر على الرابط أدناه للمتابعة:</p>
            <p style="margin: 30px 0;">
              <a href="${magicLink}" style="background-color: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
                تسجيل الدخول الآن
              </a>
            </p>
            <p style="color: #718096; font-size: 14px;">هذا الرابط صالح لمدة 15 دقيقة ويصلح لاستخدام مرة واحدة فقط.</p>
            <p style="color: #718096; font-size: 14px;">إذا لم تطلب هذا الرابط، يمكنك تجاهل هذه الرسالة بأمان.</p>
          </div>
        `,
        headers: {
          'Idempotency-Key': idempotencyKey,
        }
      })

      if (result.error) {
        throw new Error(`Resend API Error: ${result.error.message}`)
      }
    } catch (error) {
      // Never reveal token in error logs
      console.error('[MailProvider Error] Failed to send email.', error)
      throw new Error("MAIL_PROVIDER_ERROR: Delivery failed.")
    }
  }

  async sendOtp(email: string, otp: string): Promise<void> {
    try {
      const idempotencyKey = crypto.createHash('sha256').update(`otp-${email}-${Date.now()}`).digest('hex')

      const result = await this.resend.emails.send({
        from: this.fromEmail,
        to: email,
        subject: 'رمز التحقق الخاص بك',
        html: `
          <div dir="rtl" style="font-family: Arial, sans-serif; text-align: right; padding: 20px;">
            <h2 style="color: #4a5568;">رمز التحقق الخاص بك</h2>
            <p>مرحباً،</p>
            <p>الرجاء استخدام الرمز التالي للمتابعة:</p>
            <h1 style="letter-spacing: 5px; color: #6366f1;">${otp}</h1>
            <p style="color: #718096; font-size: 14px;">هذا الرمز صالح لمدة 15 دقيقة ويصلح لاستخدام مرة واحدة فقط.</p>
          </div>
        `,
        headers: { 'Idempotency-Key': idempotencyKey }
      })

      if (result.error) throw new Error(result.error.message)
    } catch (__error) {
      console.error('[MailProvider Error] Failed to send OTP.')
      throw new Error("MAIL_PROVIDER_ERROR: Delivery failed.")
    }
  }
}

export function getMailProvider(): MailProvider {
  const env = process.env.APP_ENV || process.env.NODE_ENV
  const provider = process.env.EMAIL_PROVIDER

  if (env === "production" || env === "preview") {
    if (provider !== 'resend') {
      throw new Error(`PRODUCTION_CONFIGURATION_ERROR: EMAIL_PROVIDER must be "resend" in ${env}.`)
    }
    return new ResendEmailProvider()
  }

  if (env === "test") {
    return new TestMailProvider()
  }

  return new DevelopmentMailProvider()
}

// In Next.js App Router, prefer instantiation per-request to avoid global mutable state issues in serverless
// We use a proxy here to avoid throwing configuration errors during `next build` static analysis.
export const mailProvider: MailProvider = new Proxy({} as MailProvider, {
  get(target, prop) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (!(target as any).__instance) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (target as any).__instance = getMailProvider()
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return ((target as any).__instance as any)[prop]
  }
})
