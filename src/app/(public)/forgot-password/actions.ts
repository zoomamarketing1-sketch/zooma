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
    return { status: "error", message: "حدث خطأ أثناء معالجة الطلب، يرجى المحاولة بعد قليل." }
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
    return { status: "error", message: (error instanceof Error ? error.message : String(error)) || "رمز التحقق غير صحيح أو منتهي الصلاحية" }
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
    return { status: "error", message: (error instanceof Error ? error.message : String(error)) || "حدث خطأ أثناء إعادة تعيين كلمة المرور" }
  }
}
