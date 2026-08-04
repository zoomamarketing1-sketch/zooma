"use server"

import { startRegistration, completeRegistration } from "@/modules/auth/application/registration-service"
import { headers } from "next/headers"
import { z } from "zod"
import { createSession } from "@/modules/auth/infrastructure/session"
import { enforceAuthenticationBlock } from "@/modules/auth/application/authentication-attempt-service"
import { resolvePostLoginDestination } from "@/modules/auth/application/post-login-redirect"
import { redirect } from "next/navigation"
import type { AuthActionState } from "@/modules/auth/application/auth-action-state"

const startSchema = z.object({
  fullName: z.string().min(2, "الاسم الكامل مطلوب"),
  businessName: z.string().min(2, "اسم الشركة مطلوب"),
  email: z.string().email("البريد الإلكتروني غير صحيح"),
  password: z.string().min(12, "يجب أن تتكون كلمة المرور من 12 حرفاً على الأقل"),
  termsAccepted: z.string().refine(val => val === "on", "يجب الموافقة على الشروط")
})

const verifySchema = z.object({
  challengeId: z.string().min(1),
  otpCode: z.string().length(6, "رمز التحقق يجب أن يكون 6 أرقام")
})

export async function startRegistrationAction(prevState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  try {
    const rawData = Object.fromEntries(formData.entries())
    const validated = startSchema.safeParse(rawData)
    if (!validated.success) {
      console.error("VALIDATION ERROR:", validated.error); return { status: "error", message: "البيانات غير صالحة", fieldErrors: validated.error.flatten().fieldErrors }
    }

    const reqHeaders = await headers()
    const ip = reqHeaders.get("x-forwarded-for") || "127.0.0.1"

    const emailToBlock = validated.data.email || 'unknown@example.com'
    await enforceAuthenticationBlock({ email: emailToBlock, ipAddress: ip, route: '/register/start' })

    const result = await startRegistration({
      fullName: validated.data.fullName,
      businessName: validated.data.businessName,
      email: validated.data.email,
      password: validated.data.password,
      termsAccepted: true
    }, ip)
    
    return { status: "success", challengeId: result.challengeId, isExisting: result.isExisting, nextStep: "VERIFY_EMAIL" }
  } catch (error: unknown) {
    const correlationId = crypto.randomUUID()
    console.error(`[Register-Start] Error [${correlationId}]:`, error instanceof Error ? error.message : String(error))
    
    const errMessage = error instanceof Error ? error.message : ""
    if (errMessage.includes("AUTH_TEMPORARY_BLOCK")) {
      return { status: "error", message: "لقد تجاوزت الحد المسموح به. يرجى المحاولة بعد قليل." }
    }
    return { status: "error", message: `حدث خطأ أثناء معالجة الطلب. رمز التتبع: ${correlationId}` }
  }
}

export async function verifyRegistrationAction(prevState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  let destination = "/forbidden"
  try {
    const rawData = Object.fromEntries(formData.entries())
    const validated = verifySchema.safeParse(rawData)
    if (!validated.success) {
      return { status: "error", message: "بيانات التحقق غير صالحة", fieldErrors: validated.error.flatten().fieldErrors }
    }

    const reqHeaders = await headers()
    const ip = reqHeaders.get("x-forwarded-for") || "127.0.0.1"

    const emailToBlock = 'unknown@example.com' // Verify endpoint doesn't have email in payload
    await enforceAuthenticationBlock({ email: emailToBlock, ipAddress: ip, route: '/register/verify' })

    const user = await completeRegistration(validated.data.challengeId, validated.data.otpCode, ip)
    await createSession(user.id)
    destination = await resolvePostLoginDestination(user.id)
  } catch (error: unknown) {
    const correlationId = crypto.randomUUID()
    const errMessage = error instanceof Error ? error.message : ""
    if (errMessage.includes("AUTH_TEMPORARY_BLOCK")) {
      return { status: "error", message: "لقد تجاوزت الحد المسموح به. يرجى المحاولة بعد قليل." }
    }
    console.error(`[Register-Verify] Error [${correlationId}]:`, error)
    return { status: "error", message: `رمز التحقق غير صحيح أو منتهي الصلاحية. رمز التتبع: ${correlationId}` }
  }
  
  redirect(destination)
}
