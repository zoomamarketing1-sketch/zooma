import { requireSalesContext } from '@/modules/auth/application/sales-context'
import { listAgentCommissions } from '@/modules/crm/application/commission-service'
import Link from 'next/link'

export const metadata = {
  title: 'عمولاتي | مبيعات ZOOMA',
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'معلقة', color: 'bg-amber-900/30 text-amber-300 border-amber-800' },
  EARNED: { label: 'مكتسبة', color: 'bg-blue-900/30 text-blue-300 border-blue-800' },
  APPROVED: { label: 'موافق عليها', color: 'bg-violet-900/30 text-violet-300 border-violet-800' },
  PAID: { label: 'مدفوعة', color: 'bg-green-900/30 text-green-300 border-green-800' },
  REVERSED: { label: 'مسترجعة', color: 'bg-red-900/30 text-red-400 border-red-800' },
  CANCELLED: { label: 'ملغية', color: 'bg-slate-800/50 text-slate-400 border-slate-700' },
}

const SOURCE_LABELS: Record<string, string> = {
  QUOTE_ACCEPTED: 'قبول عرض سعر',
  INVOICE_PAID: 'دفع فاتورة',
  DEAL_WON: 'فوز بصفقة',
}

export default async function SalesCommissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string }>
}) {
  const ctx = await requireSalesContext('sales.commissions.read')
  const sp = await searchParams
  const page = sp.page ? parseInt(sp.page, 10) : 1
  const status = sp.status

  const result = await listAgentCommissions(ctx.userId, ctx.tenantId, { page, status })

  const pendingTotal = result.accruals.filter(a => ['PENDING', 'EARNED', 'APPROVED'].includes(a.status)).reduce((s, a) => s + a.amountMinor, 0)
  const paidTotal = result.accruals.filter(a => a.status === 'PAID').reduce((s, a) => s + a.amountMinor, 0)

  const buildUrl = (params: Record<string, string | undefined>) => {
    const p = new URLSearchParams()
    const merged = { page: '1', status, ...params }
    Object.entries(merged).forEach(([k, v]) => { if (v) p.set(k, v) })
    return `/sales/commissions?${p.toString()}`
  }

  return (
    <div className="space-y-6" dir="rtl">
      <h1 className="text-2xl font-bold text-white">عمولاتي</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-slate-400 text-xs mb-1">في الانتظار</p>
          <p className="text-2xl font-bold text-amber-300">{(pendingTotal / 100).toLocaleString('ar-SA')}</p>
          <p className="text-xs text-slate-500 mt-0.5">SAR</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-slate-400 text-xs mb-1">مدفوعة</p>
          <p className="text-2xl font-bold text-green-300">{(paidTotal / 100).toLocaleString('ar-SA')}</p>
          <p className="text-xs text-slate-500 mt-0.5">SAR</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-slate-400 text-xs mb-1">إجمالي السجلات</p>
          <p className="text-2xl font-bold text-white">{result.total}</p>
          <p className="text-xs text-slate-500 mt-0.5">عملية</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {[undefined, 'PENDING', 'APPROVED', 'PAID', 'REVERSED'].map((s) => (
          <Link key={s ?? 'all'} href={buildUrl({ status: s, page: '1' })}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              status === s ? 'bg-violet-600 text-white border-violet-600' : 'bg-slate-800/50 text-slate-400 border-slate-700 hover:text-white'
            }`}>
            {s ? (STATUS_LABELS[s]?.label ?? s) : 'الكل'}
          </Link>
        ))}
      </div>

      <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
        {result.accruals.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">💰</div>
            <p className="text-slate-400 text-sm">لا توجد عمولات بهذه الفلاتر.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-slate-800/40 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 text-slate-400 font-medium">المصدر</th>
                  <th className="px-4 py-3 text-slate-400 font-medium">المبلغ</th>
                  <th className="px-4 py-3 text-slate-400 font-medium">الحالة</th>
                  <th className="px-4 py-3 text-slate-400 font-medium hidden md:table-cell">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {result.accruals.map((accrual) => {
                  const statusInfo = STATUS_LABELS[accrual.status] ?? { label: accrual.status, color: 'bg-slate-800 text-slate-400 border-slate-700' }
                  return (
                    <tr key={accrual.id} className="hover:bg-slate-700/20 transition-colors">
                      <td className="px-4 py-3">
                        <div className="text-xs text-slate-300">{SOURCE_LABELS[accrual.sourceType] ?? accrual.sourceType}</div>
                        <div className="text-xs text-slate-500 font-mono mt-0.5">{accrual.sourceId.slice(0, 8)}…</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-medium text-violet-300">
                          {(accrual.amountMinor / 100).toLocaleString('ar-SA')} {accrual.currency}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${statusInfo.color}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-xs hidden md:table-cell">
                        {new Date(accrual.createdAt).toLocaleDateString('ar-SA')}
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
