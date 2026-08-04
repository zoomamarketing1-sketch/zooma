"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Logo } from "@/components/ui/logo"
import { ShieldCheck, AlertCircle, Eye, EyeOff } from "lucide-react"
import { Suspense, useActionState, useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { loginAdminAction } from "./actions"

function AdminLoginForm() {
  const searchParams = useSearchParams()
  const returnTo = searchParams.get('returnTo') || ''
  const [showPassword, setShowPassword] = useState(false)

  const [state, formAction, isPending] = useActionState(loginAdminAction, {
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
    <div className="flex-1 flex items-center justify-center bg-neutral-950 py-12 px-4 sm:px-6 lg:px-8 min-h-screen">
      <div className="max-w-md w-full space-y-8 bg-neutral-900 p-8 sm:p-10 rounded-2xl shadow-2xl border border-neutral-800">

        <div className="flex flex-col items-center justify-center">
          <ShieldCheck className="w-12 h-12 text-brand mb-4" />
          <h2 className="text-center text-2xl font-bold text-white">
            الإدارة العليا
          </h2>
          <p className="mt-2 text-center text-sm text-neutral-400">
            مساحة آمنة. يتطلب تسجيل الدخول المصادقة الثنائية.
          </p>
        </div>

        <form className="space-y-6" action={formAction}>
          {returnTo && <input type="hidden" name="returnTo" value={returnTo} />}
          <div className="space-y-2">
            <Label htmlFor="email-pass" className="text-neutral-300">البريد الإلكتروني</Label>
            <Input
              id="email-pass"
              name="email"
              type="email"
              autoComplete="email"
              required
              dir="ltr"
              className="text-end bg-neutral-950 border-neutral-800 text-white placeholder:text-neutral-600 focus-visible:ring-brand"
              placeholder="admin@zooma.com"
              disabled={isPending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-neutral-300">كلمة المرور</Label>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                dir="ltr"
                disabled={isPending}
                className="pe-10 bg-neutral-950 border-neutral-800 text-white focus-visible:ring-brand"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 end-3 flex items-center text-neutral-500 hover:text-neutral-300"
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
              className="p-4 bg-red-950/50 text-red-400 rounded-md flex items-center gap-2 text-sm border border-red-900/50 outline-none"
            >
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{state.message}</span>
            </div>
          )}

          <Button type="submit" className="w-full bg-brand hover:bg-brand/90 text-white" size="lg" disabled={isPending}>
            {isPending ? "جاري التحقق..." : "متابعة للمصادقة"}
          </Button>
        </form>
      </div>
    </div>
  )
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="flex-1 flex items-center justify-center bg-neutral-950 min-h-screen"><div className="w-8 h-8 rounded-full border-4 border-brand border-t-transparent animate-spin" /></div>}>
      <AdminLoginForm />
    </Suspense>
  )
}
