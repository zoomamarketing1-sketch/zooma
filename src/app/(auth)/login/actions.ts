"use server"

import { z } from "zod"
import { prisma } from "@/lib/db/prisma"
import crypto from "crypto"
import { createRateLimiter } from "@/lib/security/rate-limit"
import { mailProvider } from "@/modules/notifications/infrastructure/mail"
import { headers } from "next/headers"
import { authenticateForWorkspace } from "@/modules/auth/application/workspace-login-service"
import { createSession } from "@/modules/auth/infrastructure/session"
import { getSafeWorkspaceReturnPath } from "@/lib/security/safe-workspace-return-path"
import { redirect } from "next/navigation"
import { cookies } from "next/headers"

const loginSchema = z.object({
  email: z.string().email("البريد الإلكتروني غير صالح"),
})

const passwordLoginSchema = z.object({
  email: z.string().email("البريد الإلكتروني غير صالح"),
  password: z.string().min(1, "كلمة المرور مطلوبة"),
})

export type LoginState = {
  success: boolean
  message: string
  errors?: Record<string, string[]>
}

export async function loginWithPasswordAction(prevState: LoginState, formData: FormData): Promise<LoginState> {
  const validated = passwordLoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  })

  if (!validated.success) {
    return {
      success: false,
      message: "يرجى التحقق من البيانات المدخلة",
      errors: validated.error.flatten().fieldErrors,
    }
  }

  const headersList = await headers()
  const ip = headersList.get("x-forwarded-for") || "unknown-ip"
  const userAgent = headersList.get("user-agent") || undefined

  const returnTo = formData.get("returnTo") as string | null

  let destination = "/forbidden"
  let mfaToken: string | undefined;

  try {
    const result = await authenticateForWorkspace({
      workspace: 'CLIENT',
      email: validated.data.email,
      password: validated.data.password,
      requestContext: { ip, userAgent }
    });

    if (result.status === 'MFA_REQUIRED') {
      mfaToken = result.preAuthToken;
      destination = `/mfa?returnTo=${encodeURIComponent(returnTo || '/portal')}`;
    } else {
      destination = getSafeWorkspaceReturnPath('CLIENT', returnTo);
    }
  } catch (err: any) {
    const correlationId = crypto.randomUUID()
    console.error(`[Client-Login-Action] Error [${correlationId}]:`, err)
    const errMsg = err?.message || String(err)
    const errCode = err?.code || ''
    
    const isInfra = 
      errMsg.includes('PRODUCTION_CONFIGURATION_ERROR') ||
      errMsg.includes('RATE_LIMIT_PROVIDER_ERROR') ||
      errMsg.includes('RATE_LIMIT_CONFIGURATION_ERROR') ||
      errMsg.includes('OUTBOX_CONFIGURATION_ERROR') ||
      errCode === 'RATE_LIMIT_PROVIDER_ERROR' ||
      errCode === 'PRODUCTION_CONFIGURATION_ERROR' ||
      errCode === 'DATABASE_UNAVAILABLE' ||
      errMsg.includes('PrismaClientInitializationError') ||
      errMsg.includes('PrismaClientRustPanicError') ||
      errMsg.includes('Can\'t reach database server') ||
      errMsg.includes('database connection') ||
      errMsg.includes('pool') ||
      errMsg.includes('connection timeout') ||
      errCode.startsWith('P1') ||
      errCode.startsWith('P2024')

    if (isInfra) {
      return {
        success: false,
        message: `تعذر تسجيل الدخول حالياً. يرجى المحاولة بعد قليل. رمز التتبع: ${correlationId}`
      }
    }
    return { success: false, message: "تعذر تسجيل الدخول باستخدام هذه البيانات." }
  }

  if (mfaToken) {
    const cookieStore = await cookies();
    cookieStore.set('__preauth', mfaToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });
  }

  redirect(destination)
}

export async function requestMagicLink(prevState: LoginState, formData: FormData): Promise<LoginState> {
  const email = formData.get("email")
  
  const validatedFields = loginSchema.safeParse({ email })

  if (!validatedFields.success) {
    return {
      success: false,
      message: "يرجى إدخال بريد إلكتروني صالح",
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  const userEmail = validatedFields.data.email

  // Rate limiting based on IP and email
  const headersList = await headers()
  const ip = headersList.get("x-forwarded-for") || "unknown-ip"
  const emailHash = crypto.createHash('sha256').update(userEmail).digest('hex')
  
  try {
    const rateLimiter = createRateLimiter()
    const rateLimitIp = await rateLimiter.check({ key: ip + "_login", limit: 5, windowMs: 300000 })
    const rateLimitEmail = await rateLimiter.check({ key: emailHash + "_login", limit: 3, windowMs: 300000 })

    if (!rateLimitIp.allowed || !rateLimitEmail.allowed) {
      return {
        success: false,
        message: "تم تجاوز الحد المسموح به. يرجى المحاولة بعد قليل."
      }
    }
  } catch {
    // If rate limiter fails (e.g. Upstash not configured), continue without blocking
  }

  // Fetch User
  const user = await prisma.user.findUnique({
    where: { email: userEmail }
  })

  if (user) {
    // Create Magic Link Token
    const rawToken = crypto.randomBytes(32).toString("hex")
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex")

    await prisma.magicLinkToken.create({
      data: {
        id: tokenHash,
        userId: user.id,
        expiresAt: new Date(Date.now() + 1000 * 60 * 15), // 15 minutes
      }
    })

    // Log the event securely
    await prisma.auditEvent.create({
      data: {
        eventType: "MAGIC_LINK_REQUESTED",
        actorUserId: user.id,
        resourceType: "User",
        resourceId: user.id,
        ipAddress: ip,
        metadata: { status: "sent" }
      }
    })

    // Send email
    try {
      await mailProvider.sendMagicLink(user.email, rawToken)
    } catch (_e) {
      console.error("[OPERATIONAL_ERROR] Failed to send magic link email.")
    }
  } else {
    // Prevent account enumeration
    await new Promise(resolve => setTimeout(resolve, 500))
  }

  // Generic response regardless of user existence (security: no enumeration)
  return {
    success: true,
    message: "إذا كان هذا البريد مسجلاً، ستصلك تعليمات الدخول خلال دقيقة."
  }
}
