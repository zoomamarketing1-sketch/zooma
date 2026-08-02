"use server"

import { z } from "zod"
import { prisma } from "@/lib/db/prisma"
import crypto from "crypto"
import { rateLimiter } from "@/lib/security/rate-limit"
import { mailProvider } from "@/modules/notifications/infrastructure/mail"
import { headers } from "next/headers"

const loginSchema = z.object({
  email: z.string().email("البريد الإلكتروني غير صالح"),
})

export type LoginState = {
  success: boolean
  message: string
  errors?: Record<string, string[]>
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

  // 1. Rate limiting based on IP and email
  const headersList = await headers()
  const ip = headersList.get("x-forwarded-for") || "unknown-ip"
  const emailHash = crypto.createHash('sha256').update(userEmail).digest('hex')
  
  const rateLimitIp = await rateLimiter.check({ key: ip + "_login", limit: 5, windowMs: 300000 }) // 5 per 5 mins
  const rateLimitEmail = await rateLimiter.check({ key: emailHash + "_login", limit: 3, windowMs: 300000 }) // 3 per 5 mins

  if (!rateLimitIp.allowed || !rateLimitEmail.allowed) {
    return {
      success: false,
      message: "تم تجاوز الحد المسموح به. يرجى المحاولة بعد قليل."
    }
  }

  // 2. Fetch User
  const user = await prisma.user.findUnique({
    where: { email: userEmail }
  })

  if (user) {
    // 3. Create Magic Link Token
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
        metadata: { status: "DEV_ADAPTER_ONLY" }
      }
    })

    // Send email using the configured provider
    try {
      await mailProvider.sendMagicLink(user.email, rawToken)
    } catch (_e) {
      // In production, we log the operational failure securely, but we still return
      // the generic success message below to prevent account enumeration.
      console.error("[OPERATIONAL_ERROR] Failed to send magic link email.")
    }
  } else {
    // Prevent account enumeration by simulating processing time
    await new Promise(resolve => setTimeout(resolve, 500))
  }

  // 4. Return generic secure response regardless of user existence
  return {
    success: true,
    message: "إذا كانت البيانات صالحة، فستصلك تعليمات تسجيل الدخول."
  }
}
