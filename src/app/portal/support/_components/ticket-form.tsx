"use client"

import { useActionState, useEffect } from "react"
import { createTicket } from "../_actions"
import { AlertCircle, Send } from "lucide-react"
import { useRouter } from "next/navigation"

export function TicketForm() {
  const [state, formAction, isPending] = useActionState(createTicket, null)
  const router = useRouter()

  useEffect(() => {
    if (state?.success && state.ticketId) {
      router.push(`/portal/support/${state.ticketId}`)
    }
  }, [state, router])

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-md flex items-start gap-3 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p>{state.error}</p>
        </div>
      )}

      <div>
        <label htmlFor="subject" className="block text-sm font-medium text-neutral-700 mb-1">عنوان التذكرة</label>
        <input 
          type="text" 
          id="subject" 
          name="subject" 
          required 
          minLength={3}
          maxLength={150}
          className="w-full border border-neutral-300 rounded-md p-2.5 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          placeholder="موضوع المشكلة أو الاستفسار"
        />
      </div>

      <div>
        <label htmlFor="priority" className="block text-sm font-medium text-neutral-700 mb-1">الأهمية</label>
        <select 
          id="priority" 
          name="priority" 
          required 
          className="w-full border border-neutral-300 rounded-md p-2.5 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white"
        >
          <option value="LOW">منخفضة</option>
          <option value="NORMAL" defaultValue="NORMAL">عادية</option>
          <option value="HIGH">عالية</option>
          <option value="URGENT">عاجلة جداً</option>
        </select>
      </div>

      <div>
        <label htmlFor="message" className="block text-sm font-medium text-neutral-700 mb-1">التفاصيل</label>
        <textarea 
          id="message" 
          name="message" 
          required 
          minLength={10}
          rows={5}
          className="w-full border border-neutral-300 rounded-md p-2.5 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none"
          placeholder="يرجى كتابة تفاصيل المشكلة هنا..."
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
              فتح التذكرة
            </>
          )}
        </button>
      </div>
    </form>
  )
}
