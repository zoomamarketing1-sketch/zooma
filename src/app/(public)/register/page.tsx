"use client"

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
      <div className="max-w-md w-full space-y-8 bg-surface p-8 sm:p-10 rounded-2xl shadow-sm border border-border-subtle">
        <div className="flex flex-col items-center justify-center">
          <Logo />
          <h2 className="mt-6 text-center text-2xl font-bold text-primary">
            إنشاء حساب جديد
          </h2>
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

            <div className="flex items-center gap-2">
              <input id="termsAccepted" name="termsAccepted" type="checkbox" required className="w-4 h-4 rounded border-gray-300 text-brand focus:ring-brand" disabled={isStarting} />
              <Label htmlFor="termsAccepted" className="text-sm font-normal">أوافق على شروط الخدمة وسياسة الخصوصية</Label>
            </div>
            {startState.status === "error" && startState.fieldErrors?.termsAccepted && <p className="text-sm text-red-600">{startState.fieldErrors.termsAccepted[0]}</p>}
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
      </div>
    </div>
  )
}
