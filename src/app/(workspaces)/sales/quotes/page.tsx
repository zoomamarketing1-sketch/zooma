import { requireSalesContext } from '@/modules/auth/application/sales-context'
import { listQuotes } from '@/modules/crm/application/quote-service'
import Link from 'next/link'

export const metadata = {
  title: 'عروض الأسعار | مبيعات ZOOMA',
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
  CANCELLED: { label: 'ملغي', color: 'bg-slate-900 text-slate-600 border-slate-800' },
}

export default async function SalesQuotesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string }>
}) {
  const ctx = await requireSalesContext('sales.quotes.read')
  const sp = await searchParams
  const page = sp.page ? parseInt(sp.page, 10) : 1
  const status = sp.status

  const result = await listQuotes(ctx.tenantId, { page, status, assignedAgentId: ctx.userId })

  const buildUrl = (params: Record<string, string | undefined>) => {
    const p = new URLSearchParams()
    const merged = { page: '1', status, ...params }
    Object.entries(merged).forEach(([k, v]) => { if (v) p.set(k, v) })
    return `/sales/quotes?${p.toString()}`
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">عروض الأسعار</h1>
          <p className="text-slate-400 text-sm mt-1">{result.total} عرض إجمالاً</p>
        </div>
      </div>

      {/* Status Filter */}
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

      <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
        {result.quotes.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">📄</div>
            <p className="text-slate-400 text-sm">لا توجد عروض أسعار.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-slate-800/40 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 text-slate-400 font-medium">رقم العرض</th>
                  <th className="px-4 py-3 text-slate-400 font-medium hidden md:table-cell">العميل</th>
                  <th className="px-4 py-3 text-slate-400 font-medium hidden md:table-cell">الإجمالي</th>
                  <th className="px-4 py-3 text-slate-400 font-medium">الحالة</th>
                  <th className="px-4 py-3 text-slate-400 font-medium hidden lg:table-cell">تاريخ الإنشاء</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {result.quotes.map((quote) => {
                  const statusInfo = STATUS_LABELS[quote.status] ?? { label: quote.status, color: 'bg-slate-800 text-slate-400 border-slate-700' }
                  const total = (quote as { currentVersion?: { totalMinor: number } | null }).currentVersion?.totalMinor ?? 0
                  return (
                    <tr key={quote.id} className="hover:bg-slate-700/20 transition-colors group">
                      <td className="px-4 py-3">
                        <div className="font-mono text-sm text-violet-300">{quote.quoteNumber}</div>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="text-slate-300 text-xs">
                          {(quote as { lead?: { companyName: string } | null }).lead?.companyName ??
                           (quote as { opportunity?: { title: string } | null }).opportunity?.title ?? '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="text-violet-300 text-xs font-medium">
                          {(total / 100).toLocaleString('ar-SA')} {quote.currency}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${statusInfo.color}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-xs hidden lg:table-cell">
                        {new Date(quote.createdAt).toLocaleDateString('ar-SA')}
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/sales/quotes/${quote.id}`}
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
