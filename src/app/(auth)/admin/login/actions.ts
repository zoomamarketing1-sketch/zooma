"use server"

import { z } from "zod"
import { headers, cookies } from "next/headers"
import { authenticateForWorkspace } from "@/modules/auth/application/workspace-login-service"
import { getSafeWorkspaceReturnPath } from "@/lib/security/safe-workspace-return-path"
import { redirect } from "next/navigation"
import crypto from "crypto"

const passwordLoginSchema = z.object({
  email: z.string().email("البريد الإلكتروني غير صالح"),
  password: z.string().min(1, "كلمة المرور مطلوبة"),
})

export type LoginState = {
  success: boolean
  message: string
  errors?: Record<string, string[]>
}

export async function loginAdminAction(prevState: LoginState, formData: FormData): Promise<LoginState> {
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
      workspace: 'ADMIN',
      email: validated.data.email,
      password: validated.data.password,
      requestContext: { ip, userAgent }
    });

    if (result.status === 'MFA_REQUIRED') {
      mfaToken = result.preAuthToken;
      destination = `/admin/mfa?returnTo=${encodeURIComponent(returnTo || '/admin')}`;
    } else {
      destination = getSafeWorkspaceReturnPath('ADMIN', returnTo);
    }
  } catch (err: any) {
    const correlationId = crypto.randomUUID()
    console.error(`[Admin-Login-Action] Error [${correlationId}]:`, err)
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
