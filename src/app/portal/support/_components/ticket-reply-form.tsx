"use client"

import { useActionState } from "react"
import { addTicketMessage } from "../_actions"
import { Send, AlertCircle } from "lucide-react"

export function TicketReplyForm({ ticketId }: { ticketId: string }) {
  const [state, formAction, isPending] = useActionState(addTicketMessage, null)

  return (
    <form action={formAction} className="bg-white border border-neutral-200 rounded-xl p-4 md:p-6 shadow-sm mt-6">
      <h3 className="font-bold text-neutral-900 mb-4">إضافة رد</h3>
      
      {state?.error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-md flex items-start gap-3 text-sm mb-4">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p>{state.error}</p>
        </div>
      )}

      {state?.success && (
        <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-md flex items-start gap-3 text-sm mb-4">
          <p>تم إرسال الرد بنجاح.</p>
        </div>
      )}

      <input type="hidden" name="ticketId" value={ticketId} />
      
      <div className="mb-4">
        <textarea 
          name="message" 
          required 
          minLength={2}
          rows={4}
          className="w-full border border-neutral-300 rounded-md p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none text-sm"
          placeholder="اكتب ردك هنا..."
        />
      </div>

      <div className="flex justify-end">
        <button 
          type="submit" 
          disabled={isPending}
          className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-2.5 rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? 'جاري الإرسال...' : (
            <>
              <Send className="w-4 h-4" />
              إرسال الرد
            </>
          )}
        </button>
      </div>
    </form>
  )
}
