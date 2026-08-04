"use server"

import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"
import type { AuthActionState } from "@/modules/auth/application/auth-action-state"
import { changePassword } from "@/modules/auth/application/account-security-service"
import { headers, cookies } from "next/headers"
import crypto from "crypto"

export async function getSecurityData() {
  const ctx = await requireClientPortalContext()
  
  const sessions = await prisma.session.findMany({
    where: { userId: ctx.user.id },
    orderBy: { expiresAt: 'desc' }
  })
  
  const user = await prisma.user.findUnique({
    where: { id: ctx.user.id },
    include: {
      passwordCredential: true,
      securityState: true
    }
  })
  // We get the current session ID from headers or context if available.
  // Wait, requireClientPortalContext returns the user, but doesn't easily expose sessionId.
  // Actually, we can get sessionId from cookies
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get("zooma_session")?.value
  let currentSessionId = ""
  if (sessionCookie) {
    currentSessionId = crypto.createHash("sha256").update(sessionCookie).digest("hex")
  }
  
  return {
    currentSessionId,
    sessions: sessions.map(s => ({
      id: s.id,
      ipHash: s.ipAddress, // Using ipAddress for now as placeholder for ipHash
      userAgent: s.userAgent || 'Unknown',
      lastSeenAt: s.expiresAt // Using expiresAt as placeholder for lastSeenAt since we omitted it in Phase 1
    })),
    hasPassword: !!user?.passwordCredential,
    emailVerified: user?.securityState?.emailVerified || false,
    lastPasswordChange: user?.passwordCredential?.passwordChangedAt,
    googleEnabled: process.env.GOOGLE_AUTH_ENABLED === 'true'
  }
}

export async function revokeSessionAction(sessionId: string): Promise<AuthActionState> {
  const ctx = await requireClientPortalContext()
  await prisma.session.deleteMany({
    where: { id: sessionId, userId: ctx.user.id }
  })
  return { status: "success" }
}

export async function revokeAllOtherSessionsAction(currentSessionId: string): Promise<AuthActionState> {
  const ctx = await requireClientPortalContext()
  
  await prisma.session.deleteMany({
    where: {
      userId: ctx.user.id,
      id: { not: currentSessionId }
    }
  })
  
  return { status: "success" }
}

export async function changePasswordAction(prevState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const currentPassword = formData.get("currentPassword") as string
  const newPassword = formData.get("newPassword") as string
  const confirmPassword = formData.get("confirmPassword") as string

  if (!currentPassword || !newPassword || !confirmPassword) {
    return { status: "error", message: "جميع الحقول مطلوبة" }
  }

  if (newPassword !== confirmPassword) {
    return { status: "error", message: "كلمات المرور الجديدة غير متطابقة" }
  }

  const ctx = await requireClientPortalContext()
  const reqHeaders = await headers()
  const ip = reqHeaders.get("x-forwarded-for") || "127.0.0.1"

  try {
    await changePassword(ctx.user.id, currentPassword, newPassword, ip)
    return { status: "success", message: "تم تغيير كلمة المرور بنجاح" }
  } catch (error: unknown) {
    return { status: "error", message: (error instanceof Error ? error.message : String(error)) || "كلمة المرور الحالية غير صحيحة" }
  }
}
