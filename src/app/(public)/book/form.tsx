"use client"
import { useState, useTransition, useEffect, useRef } from "react"
import { submitBooking } from "./actions"
import { Input, Textarea } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { CheckCircle2, AlertCircle } from "lucide-react"

export default function BookingForm() {
  const [isPending, startTransition] = useTransition()
  const [state, setState] = useState<{ success: boolean; message: string; errors?: Record<string, string[]> }>({
    success: false,
    message: "",
  })
  const errorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (state.message && !state.success) {
      errorRef.current?.focus()
    }
  }, [state])

  async function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const result = await submitBooking(state, formData)
      setState(result)
    })
  }

  if (state.success) {
    return (
      <div className="bg-brand-subtle border border-brand-soft rounded-2xl p-8 text-center space-y-4">
        <CheckCircle2 className="w-16 h-16 text-brand mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-primary">تم استلام طلبك بنجاح</h3>
        <p className="text-secondary">{state.message}</p>
      </div>
    )
  }

  return (
    <form action={handleSubmit} className="space-y-6">
      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="_website_url">Website URL (leave empty)</label>
        <input type="text" id="_website_url" name="_website_url" tabIndex={-1} autoComplete="off" />
      </div>

      {state.message && !state.success && (
        <div 
          ref={errorRef}
          tabIndex={-1}
          role="alert"
          className="p-4 bg-red-50 text-red-800 rounded-md flex items-center gap-2 text-sm border border-red-200 outline-none focus-ring mb-6"
        >
          <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{state.message}</span>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="name">الاسم الكريم <span className="text-error">*</span></Label>
          <Input 
            id="name" 
            name="name" 
            required 
            placeholder="أحمد محمد" 
            disabled={isPending} 
            aria-invalid={!!state.errors?.name}
            aria-describedby={state.errors?.name ? "name-error" : undefined}
          />
          {state.errors?.name && <p id="name-error" className="text-sm text-error" role="alert">{state.errors.name[0]}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="businessName">اسم المشروع <span className="text-error">*</span></Label>
          <Input 
            id="businessName" 
            name="businessName" 
            required 
            placeholder="زوما للتسويق" 
            disabled={isPending} 
            aria-invalid={!!state.errors?.businessName}
            aria-describedby={state.errors?.businessName ? "businessName-error" : undefined}
          />
          {state.errors?.businessName && <p id="businessName-error" className="text-sm text-error" role="alert">{state.errors.businessName[0]}</p>}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="phone">رقم الجوال <span className="text-error">*</span></Label>
          <Input 
            id="phone" 
            name="phone" 
            type="tel" 
            dir="ltr" 
            className="text-end" 
            required 
            placeholder="+966 5..." 
            disabled={isPending} 
            aria-invalid={!!state.errors?.phone}
            aria-describedby={state.errors?.phone ? "phone-error" : undefined}
          />
          {state.errors?.phone && <p id="phone-error" className="text-sm text-error" role="alert">{state.errors.phone[0]}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">البريد الإلكتروني <span className="text-error">*</span></Label>
          <Input 
            id="email" 
            name="email" 
            type="email" 
            dir="ltr" 
            className="text-end" 
            required 
            placeholder="email@example.com" 
            disabled={isPending} 
            aria-invalid={!!state.errors?.email}
            aria-describedby={state.errors?.email ? "email-error" : undefined}
          />
          {state.errors?.email && <p id="email-error" className="text-sm text-error" role="alert">{state.errors.email[0]}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">تصنيف المشروع <span className="text-error">*</span></Label>
        <select 
          id="category" 
          name="category" 
          required 
          disabled={isPending}
          aria-invalid={!!state.errors?.category}
          aria-describedby={state.errors?.category ? "category-error" : undefined}
          className="flex h-10 w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm focus-ring"
        >
          <option value="">اختر تصنيف...</option>
          <option value="retail">متجر تجزئة / إلكتروني</option>
          <option value="fnb">مطعم / مقهى</option>
          <option value="service">خدمات (استشارات، طبية، صيانة..)</option>
          <option value="startup">شركة ناشئة</option>
          <option value="other">أخرى</option>
        </select>
        {state.errors?.category && <p id="category-error" className="text-sm text-error" role="alert">{state.errors.category[0]}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="challenge">ما هو أكبر تحدي تواجهه حالياً؟ <span className="text-error">*</span></Label>
        <Textarea 
          id="challenge" 
          name="challenge" 
          required 
          placeholder="مثال: أواجه صعوبة في استقبال الطلبات وتنظيمها على الواتساب..." 
          className="min-h-[120px]"
          disabled={isPending} 
          aria-invalid={!!state.errors?.challenge}
          aria-describedby={state.errors?.challenge ? "challenge-error" : undefined}
        />
        {state.errors?.challenge && <p id="challenge-error" className="text-sm text-error" role="alert">{state.errors.challenge[0]}</p>}
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={isPending}>
        {isPending ? "جاري إرسال الطلب..." : "تأكيد وإرسال الطلب"}
      </Button>
      
      <p className="text-xs text-secondary text-center">
        بالنقر على &quot;تأكيد وإرسال الطلب&quot;، أنت توافق على سياسة الخصوصية الخاصة بنا.
      </p>
    </form>
  )
}
