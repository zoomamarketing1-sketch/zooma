"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Logo } from "@/components/ui/logo"
import { CheckCircle2, AlertCircle, Eye, EyeOff, Mail, Lock } from "lucide-react"
import Link from "next/link"
import { useActionState, useEffect, useRef, useState } from "react"
import { loginWithPasswordAction, requestMagicLink } from "./actions"

export default function LoginPage() {
  const [mode, setMode] = useState<"magic" | "password">("password")
  const [showPassword, setShowPassword] = useState(false)

  const [magicState, magicAction, isMagicPending] = useActionState(requestMagicLink, {
    success: false,
    message: "",
  })
  const [passState, passAction, isPassPending] = useActionState(loginWithPasswordAction, {
    success: false,
    message: "",
  })

  const state = mode === "magic" ? magicState : passState
  const isPending = mode === "magic" ? isMagicPending : isPassPending
  const errorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (state.message && !state.success) {
      errorRef.current?.focus()
    }
  }, [state])

  const handleGoogleLogin = () => {
    window.location.href = "/api/auth/google/init"
  }

  return (
    <div className="flex-1 flex items-center justify-center bg-page py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6 bg-surface p-8 sm:p-10 rounded-2xl shadow-sm border border-border-subtle">

        {/* Header */}
        <div className="flex flex-col items-center justify-center">
          <Logo />
          <h2 className="mt-6 text-center text-2xl font-bold text-primary">
            تسجيل الدخول
          </h2>
          <p className="mt-2 text-center text-sm text-secondary">
            مرحباً بك في منصة ZOOMA
          </p>
        </div>

        {state.success ? (
          <div className="bg-brand-subtle border border-brand-soft rounded-lg p-6 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-brand mx-auto" />
            <h3 className="font-bold text-primary">
              {mode === "magic" ? "تم إرسال الرابط" : "تم تسجيل الدخول"}
            </h3>
            <p className="text-sm text-secondary">{state.message}</p>
          </div>
        ) : (
          <>
            {/* Google Login */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-border-subtle rounded-xl bg-surface hover:bg-surface-muted transition-colors text-sm font-medium text-primary shadow-sm"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              متابعة بحساب Google
            </button>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border-subtle" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-3 bg-surface text-secondary">أو</span>
              </div>
            </div>

            {/* Mode Tabs */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-surface-muted rounded-xl">
              <button
                type="button"
                onClick={() => setMode("password")}
                className={`py-2 px-3 text-sm font-medium rounded-lg transition-all ${
                  mode === "password"
                    ? "bg-surface text-primary shadow-sm"
                    : "text-secondary hover:text-primary"
                }`}
              >
                <Lock className="w-4 h-4 inline-block ml-1.5" />
                بكلمة المرور
              </button>
              <button
                type="button"
                onClick={() => setMode("magic")}
                className={`py-2 px-3 text-sm font-medium rounded-lg transition-all ${
                  mode === "magic"
                    ? "bg-surface text-primary shadow-sm"
                    : "text-secondary hover:text-primary"
                }`}
              >
                <Mail className="w-4 h-4 inline-block ml-1.5" />
                رابط سحري
              </button>
            </div>

            {/* Password Form */}
            {mode === "password" ? (
              <form className="space-y-4" action={passAction}>
                <div className="space-y-2">
                  <Label htmlFor="email-pass">البريد الإلكتروني</Label>
                  <Input
                    id="email-pass"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    dir="ltr"
                    className="text-end"
                    placeholder="email@example.com"
                    disabled={isPending}
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">كلمة المرور</Label>
                    <Link href="/forgot-password" className="text-xs text-brand hover:underline">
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
                      className="absolute inset-y-0 end-3 flex items-center text-secondary hover:text-primary"
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {passState.message && !passState.success && (
                  <div
                    ref={errorRef}
                    tabIndex={-1}
                    role="alert"
                    className="p-4 bg-red-50 text-red-800 rounded-md flex items-center gap-2 text-sm border border-red-200 outline-none"
                  >
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <span>{passState.message}</span>
                  </div>
                )}

                <Button type="submit" className="w-full" size="lg" disabled={isPending}>
                  {isPending ? "جاري الدخول..." : "تسجيل الدخول"}
                </Button>
              </form>
            ) : (
              /* Magic Link Form */
              <form className="space-y-4" action={magicAction}>
                <div className="space-y-2">
                  <Label htmlFor="email-magic">البريد الإلكتروني</Label>
                  <Input
                    id="email-magic"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    dir="ltr"
                    className="text-end"
                    placeholder="email@example.com"
                    disabled={isPending}
                    aria-invalid={!!magicState.errors?.email}
                  />
                  {magicState.errors?.email && (
                    <p className="text-sm text-red-600 mt-1" role="alert">
                      {magicState.errors.email[0]}
                    </p>
                  )}
                </div>

                {magicState.message && !magicState.success && (
                  <div
                    ref={errorRef}
                    tabIndex={-1}
                    role="alert"
                    className="p-4 bg-red-50 text-red-800 rounded-md flex items-center gap-2 text-sm border border-red-200 outline-none"
                  >
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <span>{magicState.message}</span>
                  </div>
                )}

                <Button type="submit" className="w-full" size="lg" disabled={isPending}>
                  {isPending ? "جاري الإرسال..." : "إرسال رابط الدخول"}
                </Button>
              </form>
            )}

            {/* Register Link */}
            <p className="text-center text-sm text-secondary">
              ليس لديك حساب؟{" "}
              <Link href="/register" className="text-brand font-medium hover:underline">
                سجّل الآن
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  )
}
