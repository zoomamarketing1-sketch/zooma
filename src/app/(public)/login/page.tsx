"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Logo } from "@/components/ui/logo"
import { CheckCircle2, AlertCircle } from "lucide-react"

import { useActionState, useEffect, useRef } from "react"
import { requestMagicLink } from "./actions"

export default function LoginPage() {
  const [state, action, isPending] = useActionState(requestMagicLink, {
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
    <div className="flex-1 flex items-center justify-center bg-page py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-surface p-8 sm:p-10 rounded-2xl shadow-sm border border-border-subtle">
        
        <div className="flex flex-col items-center justify-center">
          <Logo />
          <h2 className="mt-6 text-center text-2xl font-bold text-primary">
            تسجيل الدخول
          </h2>
          <p className="mt-2 text-center text-sm text-secondary">
            أدخل بريدك الإلكتروني المعتمد لإرسال رابط الدخول السحري.
          </p>
        </div>

        {state.success ? (
          <div className="bg-brand-subtle border border-brand-soft rounded-lg p-6 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-brand mx-auto" />
            <h3 className="font-bold text-primary">تم إرسال الرابط</h3>
            <p className="text-sm text-secondary">
              {state.message}
            </p>
          </div>
        ) : (
          <form className="mt-8 space-y-6" action={action}>
            <div className="space-y-2">
              <Label htmlFor="email-address">البريد الإلكتروني</Label>
              <Input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                dir="ltr"
                className="text-end"
                placeholder="email@example.com"
                disabled={isPending}
                aria-invalid={!!state.errors?.email}
                aria-describedby={state.errors?.email ? "email-error" : undefined}
              />
              {state.errors?.email && (
                <p id="email-error" className="text-sm text-red-600 mt-1" role="alert">
                  {state.errors.email[0]}
                </p>
              )}
            </div>

            {state.message && !state.success && (
              <div 
                ref={errorRef}
                tabIndex={-1}
                role="alert"
                className="p-4 bg-red-50 text-red-800 rounded-md flex items-center gap-2 text-sm border border-red-200 outline-none focus-ring"
              >
                <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{state.message}</span>
              </div>
            )}

            <Button type="submit" className="w-full" size="lg" disabled={isPending}>
              {isPending ? "جاري الإرسال..." : "إرسال رابط الدخول"}
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}
