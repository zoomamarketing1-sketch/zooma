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
  termsAccepted: z.string().refine(val => val === "on", "يجب الموافقة على شروط الخدمة"),
  privacyAccepted: z.string().refine(val => val === "on", "يجب الموافقة على سياسة الخصوصية")
})

const verifySchema = z.object({
  challengeId: z.string().min(1),
  otpCode: z.string().length(6, "رمز التحقق يجب أن يكون 6 أرقام")
})

export async function startRegistrationAction(prevState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const rawData = Object.fromEntries(formData.entries())
  const validated = startSchema.safeParse(rawData)
  if (!validated.success) {
    console.error("VALIDATION ERROR:", validated.error); return { status: "error", message: "البيانات غير صالحة", fieldErrors: validated.error.flatten().fieldErrors }
  }

  const reqHeaders = await headers()
  const ip = reqHeaders.get("x-forwarded-for") || "127.0.0.1"

  try {
    const emailToBlock = validated.data.email || 'unknown@example.com'
    await enforceAuthenticationBlock({ email: emailToBlock, ipAddress: ip, route: '/register/start' })

    const result = await startRegistration({
      fullName: validated.data.fullName,
      businessName: validated.data.businessName,
      email: validated.data.email,
      password: validated.data.password,
      termsAccepted: true,
      privacyAccepted: true
    }, ip)
    
    return { status: "success", challengeId: result.challengeId, isExisting: result.isExisting, nextStep: "VERIFY_EMAIL" }
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : ""
    if (errMessage.includes("AUTH_TEMPORARY_BLOCK")) {
      return { status: "error", message: "لقد تجاوزت الحد المسموح به. يرجى المحاولة بعد قليل." }
    }
    if (errMessage.includes("RATE_LIMIT_PROVIDER_ERROR") || errMessage.includes("PRODUCTION_CONFIGURATION_ERROR")) {
      const correlationId = crypto.randomUUID()
      console.error(`[Server Diagnostic] [CorrelationID: ${correlationId}] Route: /register, Operation: startRegistration, Error: ${errMessage}, Timestamp: ${new Date().toISOString()}`)
      return { status: "error", message: `تعذر إكمال الطلب حالياً. رمز التتبع: ${correlationId}` }
    }
    const correlationId = crypto.randomUUID()
    console.error(`[Server Diagnostic] [CorrelationID: ${correlationId}] Route: /register, Operation: startRegistration, Unexpected Error, Timestamp: ${new Date().toISOString()}`, error)
    return { status: "error", message: `حدث خطأ أثناء معالجة الطلب، يرجى المحاولة بعد قليل. رمز التتبع: ${correlationId}` }
  }
}

export async function verifyRegistrationAction(prevState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const rawData = Object.fromEntries(formData.entries())
  const validated = verifySchema.safeParse(rawData)
  if (!validated.success) {
    return { status: "error", message: "بيانات التحقق غير صالحة", fieldErrors: validated.error.flatten().fieldErrors }
  }

  const reqHeaders = await headers()
  const ip = reqHeaders.get("x-forwarded-for") || "127.0.0.1"

    let destination = "/forbidden"
    try {
      const emailToBlock = validated.data.challengeId || 'unknown@example.com' // Use challengeId to prevent collision in tests
      await enforceAuthenticationBlock({ email: emailToBlock, ipAddress: ip, route: '/register/verify' })

    const user = await completeRegistration(validated.data.challengeId, validated.data.otpCode, ip)
    await createSession(user.id)
    destination = await resolvePostLoginDestination(user.id)
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : ""
    if (errMessage.includes("AUTH_TEMPORARY_BLOCK")) {
      return { status: "error", message: "لقد تجاوزت الحد المسموح به. يرجى المحاولة بعد قليل." }
    }
    if (errMessage.includes("RATE_LIMIT_PROVIDER_ERROR") || errMessage.includes("PRODUCTION_CONFIGURATION_ERROR")) {
      const correlationId = crypto.randomUUID()
      console.error(`[Server Diagnostic] [CorrelationID: ${correlationId}] Route: /register/verify, Operation: verifyRegistration, Error: ${errMessage}, Timestamp: ${new Date().toISOString()}`)
      return { status: "error", message: `تعذر إكمال الطلب حالياً. رمز التتبع: ${correlationId}` }
    }
    if (errMessage.includes("INVALID_OTP") || errMessage.includes("PENDING_REGISTRATION_NOT_FOUND_OR_EXPIRED")) {
      return { status: "error", message: "رمز التحقق غير صحيح أو منتهي الصلاحية" }
    }
    const correlationId = crypto.randomUUID()
    console.error(`[Server Diagnostic] [CorrelationID: ${correlationId}] Route: /register/verify, Operation: verifyRegistration, Unexpected Error, Timestamp: ${new Date().toISOString()}`, error)
    return { status: "error", message: `تعذر إكمال الطلب حالياً. رمز التتبع: ${correlationId}` }
  }
  
  redirect(destination)
}
