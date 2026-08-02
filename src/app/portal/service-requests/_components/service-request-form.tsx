"use client"

import { useActionState } from "react"
import { submitServiceRequest } from "../_actions"
import { Send, AlertCircle, CheckCircle2 } from "lucide-react"

export function ServiceRequestForm() {
  const [state, formAction, isPending] = useActionState(submitServiceRequest, null)

  if (state?.success) {
    return (
      <div className="bg-green-50 border border-green-200 text-green-800 p-6 rounded-xl flex flex-col items-center justify-center text-center">
        <CheckCircle2 className="w-12 h-12 text-green-500 mb-4" />
        <h3 className="text-lg font-bold mb-2">تم إرسال الطلب بنجاح</h3>
        <p className="text-sm">سيقوم فريق الدعم بمراجعة طلبك والتواصل معك قريباً.</p>
        <button 
          onClick={() => window.location.reload()}
          className="mt-6 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 transition-colors"
        >
          تقديم طلب آخر
        </button>
      </div>
    )
  }

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-md flex items-start gap-3 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p>{state.error}</p>
        </div>
      )}

      <div>
        <label htmlFor="category" className="block text-sm font-medium text-neutral-700 mb-1">نوع الطلب</label>
        <select 
          id="category" 
          name="category" 
          required 
          className="w-full border border-neutral-300 rounded-md p-2.5 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white"
        >
          <option value="">اختر نوع الخدمة...</option>
          <option value="WEBSITE_CHANGE">تعديل على الموقع</option>
          <option value="NEW_PAGE">صفحة جديدة</option>
          <option value="CONTENT_UPDATE">تحديث محتوى</option>
          <option value="DESIGN_REQUEST">طلب تصميم</option>
          <option value="TECHNICAL">دعم فني وتعديل تقني</option>
          <option value="OTHER">أخرى</option>
        </select>
      </div>

      <div>
        <label htmlFor="title" className="block text-sm font-medium text-neutral-700 mb-1">عنوان الطلب</label>
        <input 
          type="text" 
          id="title" 
          name="title" 
          required 
          minLength={3}
          maxLength={100}
          className="w-full border border-neutral-300 rounded-md p-2.5 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          placeholder="مثال: تغيير صور الصفحة الرئيسية"
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-neutral-700 mb-1">التفاصيل</label>
        <textarea 
          id="description" 
          name="description" 
          required 
          minLength={10}
          rows={5}
          className="w-full border border-neutral-300 rounded-md p-2.5 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none"
          placeholder="يرجى كتابة تفاصيل طلبك هنا بوضوح لتسريع عملية التنفيذ..."
        />
      </div>

      <div className="pt-2">
        <button 
          type="submit" 
          disabled={isPending}
          className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? 'جاري الإرسال...' : (
            <>
              <Send className="w-5 h-5" />
              إرسال الطلب
            </>
          )}
        </button>
        <p className="text-xs text-neutral-500 text-center mt-3">
          الطلبات قد تخضع لسياسة باقة الاشتراك الخاصة بك.
        </p>
      </div>
    </form>
  )
}
