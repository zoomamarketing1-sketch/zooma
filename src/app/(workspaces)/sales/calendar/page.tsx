import { requireSalesContext } from '@/modules/auth/application/sales-context'
import { listFollowUps } from '@/modules/crm/application/follow-up-service'
import Link from 'next/link'

export const metadata = {
  title: 'التقويم | مبيعات ZOOMA',
}

export default async function SalesCalendarPage() {
  const ctx = await requireSalesContext('sales.workspace.read')
  const result = await listFollowUps(ctx.userId, { status: 'SCHEDULED' })

  return (
    <div className="space-y-6 text-right" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold text-white">تقويم المتابعات</h1>
        <p className="text-slate-400 text-sm mt-1">جدول مواعيد التواصل القادمة مع العملاء</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        {result.followUps.length === 0 ? (
          <p className="text-slate-500 text-xs py-4 text-center">لا توجد مواعيد مجدولة في تقويمك.</p>
        ) : (
          <div className="space-y-4">
            {result.followUps.map((f) => (
              <div key={f.id} className="flex gap-4 p-4 bg-slate-950 rounded-lg border border-slate-850">
                <div className="bg-violet-900/30 text-violet-300 font-bold p-3 rounded-lg flex flex-col justify-center items-center min-w-[70px]">
                  <span className="text-xs">{new Date(f.scheduledAt!).toLocaleDateString('ar-SA', { weekday: 'short' })}</span>
                  <span className="text-lg">{new Date(f.scheduledAt!).getDate()}</span>
                </div>
                <div>
                  <span className="text-sm font-semibold text-white block">{f.lead?.companyName ?? f.opportunity?.title}</span>
                  <span className="text-xs text-slate-400 block mt-1">{f.type} • {new Date(f.scheduledAt!).toLocaleTimeString('ar-SA')}</span>
                  {f.notes && <p className="text-xs text-slate-500 mt-2 bg-slate-900 p-2 rounded">{f.notes}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
