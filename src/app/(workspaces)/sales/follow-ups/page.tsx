import { requireSalesContext } from '@/modules/auth/application/sales-context'
import { listFollowUps } from '@/modules/crm/application/follow-up-service'
import Link from 'next/link'

export const metadata = {
  title: 'المتابعات | مبيعات ZOOMA',
}

export default async function SalesFollowUpsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string }>
}) {
  const ctx = await requireSalesContext('sales.workspace.read')
  const sp = await searchParams
  const page = sp.page ? parseInt(sp.page, 10) : 1
  const status = sp.status ?? 'SCHEDULED'

  const result = await listFollowUps(ctx.userId, { status, page })

  const buildUrl = (params: Record<string, string | undefined>) => {
    const p = new URLSearchParams()
    const merged = { page: '1', status, ...params }
    Object.entries(merged).forEach(([k, v]) => { if (v) p.set(k, v) })
    return `/sales/follow-ups?${p.toString()}`
  }

  return (
    <div className="space-y-6 text-right" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold text-white">المتابعات والمهام اليومية</h1>
        <p className="text-slate-400 text-sm mt-1">تتبع مواعيد التواصل المجدولة مع العملاء</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {['SCHEDULED', 'COMPLETED'].map((s) => (
          <Link key={s} href={buildUrl({ status: s, page: '1' })}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              status === s ? 'bg-violet-600 text-white border-violet-600' : 'bg-slate-800/50 text-slate-400 border-slate-700 hover:text-white'
            }`}>
            {s === 'SCHEDULED' ? 'المجدولة والنشطة' : 'المكتملة'}
          </Link>
        ))}
      </div>

      {/* Queue List */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        {result.followUps.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-slate-400 text-sm">لا توجد مواعيد متابعة حالياً.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-slate-800/40 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 text-slate-400 font-medium">العميل / جهة الاتصال</th>
                  <th className="px-4 py-3 text-slate-400 font-medium">النوع</th>
                  <th className="px-4 py-3 text-slate-400 font-medium">الموعد</th>
                  <th className="px-4 py-3 text-slate-400 font-medium">ملاحظات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {result.followUps.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-700/20 transition-colors">
                    <td className="px-4 py-3">
                      <span className="font-medium text-white">
                        {f.lead?.companyName ?? f.opportunity?.title}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-slate-300 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                        {f.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400">
                      {new Date(f.scheduledAt!).toLocaleString('ar-SA')}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400 max-w-xs truncate">
                      {f.notes ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
