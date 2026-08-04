"use client"

import { useActionState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Logo } from "@/components/ui/logo"
import { AlertCircle, CheckCircle2 } from "lucide-react"
import { requestResetAction, verifyResetAction, executeResetAction } from "./actions"
import Link from "next/link"
import type { AuthActionState } from "@/modules/auth/application/auth-action-state"

export default function ForgotPasswordPage() {
  const [reqState, reqAction, reqPending] = useActionState<AuthActionState, FormData>(requestResetAction, { status: "idle" })
  const [verState, verAction, verPending] = useActionState<AuthActionState, FormData>(verifyResetAction, { status: "idle" })
  const [exeState, exeAction, exePending] = useActionState<AuthActionState, FormData>(executeResetAction, { status: "idle" })
  
  const errorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if ((reqState.status !== "idle" && reqState.message) || (verState.status !== "idle" && verState.message) || (exeState.status !== "idle" && exeState.message)) {
      errorRef.current?.focus()
    }
  }, [reqState, verState, exeState])

  if (exeState.status === "success") {
    return (
      <div className="flex-1 flex items-center justify-center bg-page py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 bg-surface p-8 sm:p-10 rounded-2xl shadow-sm border border-border-subtle text-center">
          <CheckCircle2 className="w-12 h-12 text-brand mx-auto" />
          <h2 className="mt-6 text-2xl font-bold text-primary">تمت إعادة تعيين كلمة المرور</h2>
          <p className="mt-2 text-sm text-secondary">
            يمكنك الآن تسجيل الدخول باستخدام كلمة المرور الجديدة.
          </p>
          <div className="mt-8">
            <Link href="/login" className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand hover:bg-brand-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand">
              تسجيل الدخول
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (verState.status === "success" && verState.resetGrantToken) {
    return (
      <div className="flex-1 flex items-center justify-center bg-page py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 bg-surface p-8 sm:p-10 rounded-2xl shadow-sm border border-border-subtle">
          <div className="flex flex-col items-center justify-center">
            <Logo />
            <h2 className="mt-6 text-center text-2xl font-bold text-primary">
              تعيين كلمة مرور جديدة
            </h2>
          </div>

          <form className="mt-8 space-y-6" action={exeAction}>
            <input type="hidden" name="challengeId" value={verState.challengeId} />
            <input type="hidden" name="resetGrantToken" value={verState.resetGrantToken} />
            
            <div className="space-y-2">
              <Label htmlFor="password">كلمة المرور الجديدة</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                dir="ltr"
                className="text-end"
                disabled={exePending}
              />
              {exeState.status === "error" && exeState.fieldErrors?.password && (
                <p className="text-sm text-red-600 mt-1">{exeState.fieldErrors.password[0]}</p>
              )}
            </div>

            {exeState.status === "error" && exeState.message && (
              <div ref={errorRef} tabIndex={-1} className="p-4 bg-red-50 text-red-800 rounded-md flex items-center gap-2 text-sm border border-red-200">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{exeState.message}</span>
              </div>
            )}

            <Button type="submit" className="w-full" size="lg" disabled={exePending}>
              {exePending ? "جاري الحفظ..." : "حفظ كلمة المرور"}
            </Button>
          </form>
        </div>
      </div>
    )
  }

  if (reqState.status === "success" && reqState.challengeId) {
    return (
      <div className="flex-1 flex items-center justify-center bg-page py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 bg-surface p-8 sm:p-10 rounded-2xl shadow-sm border border-border-subtle">
          <div className="flex flex-col items-center justify-center">
            <Logo />
            <h2 className="mt-6 text-center text-2xl font-bold text-primary">
              تحقق من بريدك الإلكتروني
            </h2>
            <p className="mt-2 text-center text-sm text-secondary">
              أدخل الرمز المكون من 6 أرقام المرسل إلى بريدك الإلكتروني.
            </p>
            {reqState.message && (
              <p className="mt-4 text-center text-sm font-medium text-green-700 bg-green-50 p-3 rounded-md border border-green-200">
                {reqState.message}
              </p>
            )}
          </div>

          <form className="mt-8 space-y-6" action={verAction}>
            <input type="hidden" name="challengeId" value={reqState.challengeId} />
            <div className="space-y-2">
              <Label htmlFor="otpCode">رمز التحقق</Label>
              <Input
                id="otpCode"
                name="otpCode"
                type="text"
                autoComplete="one-time-code"
                required
                dir="ltr"
                className="text-center tracking-[0.5em] text-lg font-mono"
                placeholder="123456"
                maxLength={6}
                disabled={verPending}
              />
              {verState.status === "error" && verState.fieldErrors?.otpCode && (
                <p className="text-sm text-red-600 mt-1">{verState.fieldErrors.otpCode[0]}</p>
              )}
            </div>

            {verState.status === "error" && verState.message && (
              <div ref={errorRef} tabIndex={-1} className="p-4 bg-red-50 text-red-800 rounded-md flex items-center gap-2 text-sm border border-red-200">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{verState.message}</span>
              </div>
            )}

            <Button type="submit" className="w-full" size="lg" disabled={verPending}>
              {verPending ? "جاري التحقق..." : "تأكيد"}
            </Button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex items-center justify-center bg-page py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-surface p-8 sm:p-10 rounded-2xl shadow-sm border border-border-subtle">
        <div className="flex flex-col items-center justify-center">
          <Logo />
          <h2 className="mt-6 text-center text-2xl font-bold text-primary">
            نسيت كلمة المرور؟
          </h2>
        </div>

        <form className="mt-8 space-y-6" action={reqAction}>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">البريد الإلكتروني</Label>
              <Input id="email" name="email" type="email" dir="ltr" className="text-end" required disabled={reqPending} />
              {reqState.status === "error" && reqState.fieldErrors?.email && <p className="text-sm text-red-600">{reqState.fieldErrors.email[0]}</p>}
            </div>
          </div>

          {reqState.status === "error" && reqState.message && (
            <div ref={errorRef} tabIndex={-1} className="p-4 bg-red-50 text-red-800 rounded-md flex items-center gap-2 text-sm border border-red-200">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{reqState.message}</span>
            </div>
          )}

          <Button type="submit" className="w-full" size="lg" disabled={reqPending}>
            {reqPending ? "جاري الإرسال..." : "استعادة كلمة المرور"}
          </Button>
        </form>
      </div>
    </div>
  )
}
