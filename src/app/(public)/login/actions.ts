"use server"

import { z } from "zod"
import { prisma } from "@/lib/db/prisma"
import crypto from "crypto"
import { createRateLimiter } from "@/lib/security/rate-limit"
import { mailProvider } from "@/modules/notifications/infrastructure/mail"
import { headers } from "next/headers"
import { loginWithPassword } from "@/modules/auth/application/login-service"
import { createSession } from "@/modules/auth/infrastructure/session"
import { resolvePostLoginDestination } from "@/modules/auth/application/post-login-redirect"
import { redirect } from "next/navigation"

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
  try {
    const result = await loginWithPassword(validated.data.email, validated.data.password, ip, userAgent)
    await createSession(result.userId)
    destination = await resolvePostLoginDestination(result.userId, returnTo)
  } catch (err) {
    const message = err instanceof Error ? err.message : ""
    if (message === "INVALID_CREDENTIALS" || message === "INVALID_USER") {
      return { success: false, message: "البريد الإلكتروني أو كلمة المرور غير صحيحة" }
    }
    if (message.includes("BLOCKED")) {
      return { success: false, message: "تم تعليق حسابك مؤقتاً. يرجى المحاولة لاحقاً." }
    }
    const correlationId = crypto.randomUUID()
    console.error(`[Login-Action] Error [${correlationId}]:`, err)
    return { success: false, message: `حدث خطأ. يرجى المحاولة مرة أخرى. رمز التتبع: ${correlationId}` }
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
