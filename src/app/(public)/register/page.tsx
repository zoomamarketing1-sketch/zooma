"use client"

import Link from "next/link"

import { useActionState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Logo } from "@/components/ui/logo"
import { AlertCircle } from "lucide-react"
import { startRegistrationAction, verifyRegistrationAction } from "./actions"
import type { AuthActionState } from "@/modules/auth/application/auth-action-state"

export default function RegisterPage() {
  const [startState, startAction, isStarting] = useActionState<AuthActionState, FormData>(startRegistrationAction, { status: "idle" })
  const [verifyState, verifyAction, isVerifying] = useActionState<AuthActionState, FormData>(verifyRegistrationAction, { status: "idle" })
  
  const errorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if ((startState.status !== "idle" && startState.message) || (verifyState.status !== "idle" && verifyState.message)) {
      errorRef.current?.focus()
    }
  }, [startState, verifyState])

  if (startState.status === "success" && startState.challengeId) {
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
          </div>

          <form className="mt-8 space-y-6" action={verifyAction}>
            <input type="hidden" name="challengeId" value={startState.challengeId} />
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
                disabled={isVerifying}
              />
              {verifyState.status === "error" && verifyState.fieldErrors?.otpCode && (
                <p className="text-sm text-red-600 mt-1">{verifyState.fieldErrors.otpCode[0]}</p>
              )}
            </div>

            {verifyState.status === "error" && verifyState.message && (
              <div ref={errorRef} tabIndex={-1} className="p-4 bg-red-50 text-red-800 rounded-md flex items-center gap-2 text-sm border border-red-200">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{verifyState.message}</span>
              </div>
            )}

            <Button type="submit" className="w-full" size="lg" disabled={isVerifying}>
              {isVerifying ? "جاري التحقق..." : "تأكيد"}
            </Button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex items-center justify-center bg-page py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6 bg-surface p-8 sm:p-10 rounded-2xl shadow-sm border border-border-subtle">
        <div className="flex flex-col items-center justify-center">
          <Logo />
          <h2 className="mt-6 text-center text-2xl font-bold text-primary">
            إنشاء حساب جديد
          </h2>
          <p className="mt-2 text-center text-sm text-secondary">
            انضم إلى زوما واحصل على بوابة عملاء خاصة بك
          </p>
        </div>

        {/* Google Button */}
        <button
          type="button"
          onClick={() => { window.location.href = "/api/auth/google/init?intent=register" }}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-border-subtle rounded-xl bg-surface hover:bg-surface-muted transition-colors text-sm font-medium text-primary shadow-sm"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          التسجيل بحساب Google
        </button>

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border-subtle" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-3 bg-surface text-secondary">أو بالبريد الإلكتروني</span>
          </div>
        </div>

        <form className="mt-8 space-y-6" action={startAction}>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">الاسم الكامل</Label>
              <Input id="fullName" name="fullName" type="text" required disabled={isStarting} />
              {startState.status === "error" && startState.fieldErrors?.fullName && <p className="text-sm text-red-600">{startState.fieldErrors.fullName[0]}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="businessName">اسم الشركة</Label>
              <Input id="businessName" name="businessName" type="text" required disabled={isStarting} />
              {startState.status === "error" && startState.fieldErrors?.businessName && <p className="text-sm text-red-600">{startState.fieldErrors.businessName[0]}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">البريد الإلكتروني</Label>
              <Input id="email" name="email" type="email" dir="ltr" className="text-end" required disabled={isStarting} />
              {startState.status === "error" && startState.fieldErrors?.email && <p className="text-sm text-red-600">{startState.fieldErrors.email[0]}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">كلمة المرور</Label>
              <Input id="password" name="password" type="password" dir="ltr" required disabled={isStarting} />
              {startState.status === "error" && startState.fieldErrors?.password && <p className="text-sm text-red-600">{startState.fieldErrors.password[0]}</p>}
            </div>

            <div className="flex flex-col gap-3 mt-2">
              <div className="flex items-start gap-2">
                <input id="termsAccepted" name="termsAccepted" type="checkbox" required className="w-4 h-4 mt-1 rounded border-gray-300 text-brand focus:ring-brand" disabled={isStarting} />
                <Label htmlFor="termsAccepted" className="text-sm font-normal leading-tight">
                  قرأت وأوافق على <Link href="/terms" target="_blank" className="text-brand hover:underline">شروط الخدمة</Link>
                </Label>
              </div>
              {startState.status === "error" && startState.fieldErrors?.termsAccepted && <p className="text-sm text-red-600">{startState.fieldErrors.termsAccepted[0]}</p>}
              
              <div className="flex items-start gap-2">
                <input id="privacyAccepted" name="privacyAccepted" type="checkbox" required className="w-4 h-4 mt-1 rounded border-gray-300 text-brand focus:ring-brand" disabled={isStarting} />
                <Label htmlFor="privacyAccepted" className="text-sm font-normal leading-tight">
                  قرأت وأوافق على <Link href="/privacy" target="_blank" className="text-brand hover:underline">سياسة الخصوصية</Link>
                </Label>
              </div>
              {startState.status === "error" && startState.fieldErrors?.privacyAccepted && <p className="text-sm text-red-600">{startState.fieldErrors.privacyAccepted[0]}</p>}
            </div>
          </div>


          {startState.status === "error" && startState.message && (
            <div ref={errorRef} tabIndex={-1} className="p-4 bg-red-50 text-red-800 rounded-md flex items-center gap-2 text-sm border border-red-200">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{startState.message}</span>
            </div>
          )}

          <Button type="submit" className="w-full" size="lg" disabled={isStarting}>
            {isStarting ? "جاري الإرسال..." : "إنشاء الحساب"}
          </Button>
        </form>

        <p className="text-center text-sm text-secondary">
          لديك حساب بالفعل؟{" "}
          <Link href="/login" className="text-brand font-medium hover:underline">
            تسجيل الدخول
          </Link>
        </p>
      </div>
    </div>
  )
}
