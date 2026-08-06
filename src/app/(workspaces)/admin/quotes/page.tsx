import { requireAdminContext } from '@/modules/auth/application/admin-context'
import { getAdminQuotes } from '@/modules/admin/application/admin-services'
import Link from 'next/link'

export const metadata = {
  title: 'عروض الأسعار | ZOOMA Admin',
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  DRAFT: { label: 'مسودة', color: 'bg-slate-800/50 text-slate-400 border-slate-700' },
  INTERNAL_REVIEW: { label: 'مراجعة داخلية', color: 'bg-amber-900/30 text-amber-300 border-amber-800' },
  APPROVED_TO_SEND: { label: 'موافق للإرسال', color: 'bg-blue-900/30 text-blue-300 border-blue-800' },
  SENT: { label: 'أُرسل', color: 'bg-indigo-900/30 text-indigo-300 border-indigo-800' },
  VIEWED: { label: 'تمت المشاهدة', color: 'bg-violet-900/30 text-violet-300 border-violet-800' },
  ACCEPTED: { label: 'مقبول', color: 'bg-green-900/30 text-green-300 border-green-800' },
  REJECTED: { label: 'مرفوض', color: 'bg-red-900/30 text-red-400 border-red-800' },
  EXPIRED: { label: 'منتهي', color: 'bg-slate-800 text-slate-500 border-slate-700' },
}

export default async function AdminQuotesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string }>
}) {
  const ctx = await requireAdminContext({ permission: 'admin.quotes.read' })
  const sp = await searchParams
  const page = sp.page ? parseInt(sp.page, 10) : 1
  const status = sp.status

  const result = await getAdminQuotes(ctx, page, { status })

  const buildUrl = (params: Record<string, string | undefined>) => {
    const p = new URLSearchParams()
    const merged = { page: '1', status, ...params }
    Object.entries(merged).forEach(([k, v]) => { if (v) p.set(k, v) })
    return `/admin/quotes?${p.toString()}`
  }

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">عروض الأسعار</h1>
          <p className="text-slate-400 text-sm mt-1">{result.total} عرض إجمالاً في النظام</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {[undefined, 'DRAFT', 'SENT', 'VIEWED', 'ACCEPTED', 'REJECTED', 'EXPIRED'].map((s) => (
          <Link key={s ?? 'all'} href={buildUrl({ status: s, page: '1' })}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              status === s ? 'bg-violet-600 text-white border-violet-600' : 'bg-slate-800/50 text-slate-400 border-slate-700 hover:text-white'
            }`}>
            {s ? (STATUS_LABELS[s]?.label ?? s) : 'الكل'}
          </Link>
        ))}
      </div>

      {/* Table */}
      <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
        {result.quotes.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-slate-400 text-sm">لا توجد عروض أسعار حالياً.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-slate-800/40 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 text-slate-400 font-medium">رقم العرض</th>
                  <th className="px-4 py-3 text-slate-400 font-medium">الشركة</th>
                  <th className="px-4 py-3 text-slate-400 font-medium">الإجمالي</th>
                  <th className="px-4 py-3 text-slate-400 font-medium">الحالة</th>
                  <th className="px-4 py-3 text-slate-400 font-medium hidden lg:table-cell">المسؤول</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {result.quotes.map((quote) => {
                  const statusInfo = STATUS_LABELS[quote.status] ?? { label: quote.status, color: 'bg-slate-800 text-slate-400 border-slate-700' }
                  const total = quote.currentVersion?.totalMinor ?? 0
                  return (
                    <tr key={quote.id} className="hover:bg-slate-700/20 transition-colors group">
                      <td className="px-4 py-3 font-mono text-violet-300">{quote.quoteNumber}</td>
                      <td className="px-4 py-3">{quote.lead?.companyName ?? '—'}</td>
                      <td className="px-4 py-3 text-violet-300">
                        {(total / 100).toLocaleString('ar-SA')} {quote.currency}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${statusInfo.color}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <span className="text-xs text-slate-400">{quote.assignedAgent?.name ?? '—'}</span>
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/admin/quotes/${quote.id}`}
                          className="text-xs text-violet-400 hover:text-violet-300 opacity-0 group-hover:opacity-100 transition-opacity">
                          عرض ←
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {result.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {page > 1 && (
            <Link href={buildUrl({ page: String(page - 1) })} className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-slate-700 transition-colors">السابق</Link>
          )}
          <span className="px-3 py-1.5 text-xs text-slate-400">{page} / {result.totalPages}</span>
          {page < result.totalPages && (
            <Link href={buildUrl({ page: String(page + 1) })} className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-slate-700 transition-colors">التالي</Link>
          )}
        </div>
      )}
    </div>
  )
}
