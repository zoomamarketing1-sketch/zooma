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

export async function loginSalesAction(prevState: LoginState, formData: FormData): Promise<LoginState> {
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
      workspace: 'SALES',
      email: validated.data.email,
      password: validated.data.password,
      requestContext: { ip, userAgent }
    });

    if (result.status === 'MFA_REQUIRED') {
      mfaToken = result.preAuthToken;
      destination = `/sales/mfa?returnTo=${encodeURIComponent(returnTo || '/sales')}`;
    } else {
      destination = getSafeWorkspaceReturnPath('SALES', returnTo);
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : ""
    if (message === "Invalid credentials") {
      return { success: false, message: "البريد الإلكتروني أو كلمة المرور غير صحيحة" }
    }
    if (message.includes("Access denied")) {
      return { success: false, message: "ليس لديك صلاحية الدخول لهذه المساحة" }
    }
    if (message.includes("USER_INACTIVE")) {
      return { success: false, message: "تم تعليق حسابك مؤقتاً. يرجى المحاولة لاحقاً." }
    }
    const correlationId = crypto.randomUUID()
    console.error(`[Sales-Login-Action] Error [${correlationId}]:`, err)
    return { success: false, message: `حدث خطأ. يرجى المحاولة مرة أخرى. رمز التتبع: ${correlationId}` }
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
