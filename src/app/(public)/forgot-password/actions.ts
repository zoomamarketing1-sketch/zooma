"use server"

import { requestPasswordReset, verifyResetOtp, executePasswordReset } from "@/modules/auth/application/password-reset-service"
import { headers } from "next/headers"
import { z } from "zod"
import type { AuthActionState } from "@/modules/auth/application/auth-action-state"

const requestSchema = z.object({
  email: z.string().email("البريد الإلكتروني غير صحيح")
})

const verifySchema = z.object({
  challengeId: z.string().min(1),
  otpCode: z.string().length(6, "رمز التحقق يجب أن يكون 6 أرقام")
})

const resetSchema = z.object({
  challengeId: z.string().min(1),
  resetGrantToken: z.string().min(1),
  password: z.string().min(12, "يجب أن تتكون كلمة المرور من 12 حرفاً على الأقل")
})

export async function requestResetAction(prevState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const rawData = Object.fromEntries(formData.entries())
  const validated = requestSchema.safeParse(rawData)
  if (!validated.success) {
    return { status: "error", message: "البيانات غير صالحة", fieldErrors: validated.error.flatten().fieldErrors }
  }

  const reqHeaders = await headers()
  const ip = reqHeaders.get("x-forwarded-for") || "127.0.0.1"

  try {
    const result = await requestPasswordReset(validated.data.email, ip)
    return { status: "success", challengeId: result.challengeId, message: "إذا كان البريد الإلكتروني مسجلاً لدينا، فسنرسل إليه تعليمات إعادة تعيين كلمة المرور.", nextStep: "VERIFY_EMAIL" }
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : ""
    if (errMessage.includes("AUTH_TEMPORARY_BLOCK")) {
      return { status: "error", message: "لقد تجاوزت الحد المسموح به. يرجى المحاولة بعد قليل." }
    }
    if (errMessage.includes("RATE_LIMIT_PROVIDER_ERROR") || errMessage.includes("PRODUCTION_CONFIGURATION_ERROR")) {
      const correlationId = crypto.randomUUID()
      console.error(`[Server Diagnostic] [CorrelationID: ${correlationId}] Route: /forgot-password, Operation: requestResetAction, Error: ${errMessage}, Timestamp: ${new Date().toISOString()}`)
      return { status: "error", message: `تعذر إكمال الطلب حالياً. رمز التتبع: ${correlationId}` }
    }
    const correlationId = crypto.randomUUID()
    console.error(`[Server Diagnostic] [CorrelationID: ${correlationId}] Route: /forgot-password, Operation: requestResetAction, Unexpected Error, Timestamp: ${new Date().toISOString()}`, error)
    return { status: "error", message: `حدث خطأ أثناء معالجة الطلب، يرجى المحاولة بعد قليل. رمز التتبع: ${correlationId}` }
  }
}

export async function verifyResetAction(prevState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const rawData = Object.fromEntries(formData.entries())
  const validated = verifySchema.safeParse(rawData)
  if (!validated.success) {
    return { status: "error", message: "البيانات غير صالحة", fieldErrors: validated.error.flatten().fieldErrors }
  }

  const reqHeaders = await headers()
  const ip = reqHeaders.get("x-forwarded-for") || "127.0.0.1"

  try {
    const result = await verifyResetOtp(validated.data.challengeId, validated.data.otpCode, ip)
    return { status: "success", challengeId: result.challengeId, resetGrantToken: result.resetGrantToken, nextStep: "RESET_PASSWORD" }
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : String(error)
    if (errMessage.includes("AUTH_TEMPORARY_BLOCK")) {
      return { status: "error", message: "لقد تجاوزت الحد المسموح به. يرجى المحاولة بعد قليل." }
    }
    if (errMessage.includes("RATE_LIMIT_PROVIDER_ERROR") || errMessage.includes("PRODUCTION_CONFIGURATION_ERROR")) {
      const correlationId = crypto.randomUUID()
      console.error(`[Server Diagnostic] [CorrelationID: ${correlationId}] Route: /forgot-password, Operation: verifyResetAction, Error: ${errMessage}, Timestamp: ${new Date().toISOString()}`)
      return { status: "error", message: `تعذر إكمال الطلب حالياً. رمز التتبع: ${correlationId}` }
    }
    if (errMessage.includes("INVALID_OTP") || errMessage.includes("CHALLENGE_NOT_FOUND_OR_EXPIRED")) {
      return { status: "error", message: "رمز التحقق غير صحيح أو منتهي الصلاحية" }
    }
    const correlationId = crypto.randomUUID()
    console.error(`[Server Diagnostic] [CorrelationID: ${correlationId}] Route: /forgot-password, Operation: verifyResetAction, Unexpected Error, Timestamp: ${new Date().toISOString()}`, error)
    return { status: "error", message: `تعذر إكمال الطلب حالياً. رمز التتبع: ${correlationId}` }
  }
}

export async function executeResetAction(prevState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const rawData = Object.fromEntries(formData.entries())
  const validated = resetSchema.safeParse(rawData)
  if (!validated.success) {
    return { status: "error", message: "البيانات غير صالحة", fieldErrors: validated.error.flatten().fieldErrors }
  }

  const reqHeaders = await headers()
  const ip = reqHeaders.get("x-forwarded-for") || "127.0.0.1"

  try {
    await executePasswordReset(validated.data.challengeId, validated.data.resetGrantToken, validated.data.password, ip)
    return { status: "success", nextStep: "COMPLETE" }
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : String(error)
    if (errMessage.includes("AUTH_TEMPORARY_BLOCK")) {
      return { status: "error", message: "لقد تجاوزت الحد المسموح به. يرجى المحاولة بعد قليل." }
    }
    if (errMessage.includes("RATE_LIMIT_PROVIDER_ERROR") || errMessage.includes("PRODUCTION_CONFIGURATION_ERROR")) {
      const correlationId = crypto.randomUUID()
      console.error(`[Server Diagnostic] [CorrelationID: ${correlationId}] Route: /forgot-password, Operation: executeResetAction, Error: ${errMessage}, Timestamp: ${new Date().toISOString()}`)
      return { status: "error", message: `تعذر إكمال الطلب حالياً. رمز التتبع: ${correlationId}` }
    }
    if (errMessage.includes("INVALID_GRANT_TOKEN")) {
      return { status: "error", message: "رمز الصلاحية غير صحيح أو منتهي" }
    }
    const correlationId = crypto.randomUUID()
    console.error(`[Server Diagnostic] [CorrelationID: ${correlationId}] Route: /forgot-password, Operation: executeResetAction, Unexpected Error, Timestamp: ${new Date().toISOString()}`, error)
    return { status: "error", message: `حدث خطأ أثناء إعادة تعيين كلمة المرور. رمز التتبع: ${correlationId}` }
  }
}
