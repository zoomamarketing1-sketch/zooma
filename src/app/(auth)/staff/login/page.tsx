"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Logo } from "@/components/ui/logo"
import { Briefcase, AlertCircle, Eye, EyeOff } from "lucide-react"
import { Suspense, useActionState, useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { loginStaffAction } from "./actions"
import Link from "next/link"

function StaffLoginForm() {
  const searchParams = useSearchParams()
  const returnTo = searchParams.get('returnTo') || ''
  const [showPassword, setShowPassword] = useState(false)

  const [state, formAction, isPending] = useActionState(loginStaffAction, {
    success: false,
    message: "",
  })

  const errorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (state.message && !state.success) {
      errorRef.current?.focus()
    }
  }, [state])

  return (
    <div className="flex-1 flex items-center justify-center bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 min-h-screen">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-2xl shadow-md border border-slate-200">

        <div className="flex flex-col items-center justify-center">
          <Briefcase className="w-12 h-12 text-slate-700 mb-4" />
          <h2 className="text-center text-2xl font-bold text-slate-900">
            فريق العمل
          </h2>
          <p className="mt-2 text-center text-sm text-slate-500">
            أدخل بيانات حسابك للمتابعة.
          </p>
        </div>

        <form className="space-y-6" action={formAction}>
          {returnTo && <input type="hidden" name="returnTo" value={returnTo} />}
          <div className="space-y-2">
            <Label htmlFor="email-pass" className="text-slate-700">البريد الإلكتروني</Label>
            <Input
              id="email-pass"
              name="email"
              type="email"
              autoComplete="email"
              required
              dir="ltr"
              className="text-end"
              placeholder="staff@zooma.com"
              disabled={isPending}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-slate-700">كلمة المرور</Label>
              <Link href="/staff/forgot-password" className="text-xs text-slate-600 hover:underline">
                نسيت كلمة المرور؟
              </Link>
            </div>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                dir="ltr"
                disabled={isPending}
                className="pe-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 end-3 flex items-center text-slate-400 hover:text-slate-600"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {state.message && !state.success && (
            <div
              ref={errorRef}
              tabIndex={-1}
              role="alert"
              className="p-4 bg-red-50 text-red-700 rounded-md flex items-center gap-2 text-sm border border-red-200 outline-none"
            >
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{state.message}</span>
            </div>
          )}

          <Button type="submit" className="w-full bg-slate-800 hover:bg-slate-700 text-white" size="lg" disabled={isPending}>
            {isPending ? "جاري التحقق..." : "متابعة"}
          </Button>
        </form>
      </div>
    </div>
  )
}

export default function StaffLoginPage() {
  return (
    <Suspense fallback={<div className="flex-1 flex items-center justify-center bg-slate-50 min-h-screen"><div className="w-8 h-8 rounded-full border-4 border-slate-300 border-t-slate-800 animate-spin" /></div>}>
      <StaffLoginForm />
    </Suspense>
  )
}
