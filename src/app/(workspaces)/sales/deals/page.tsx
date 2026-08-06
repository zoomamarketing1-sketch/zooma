import { requireSalesContext } from '@/modules/auth/application/sales-context'
import { listOpportunities } from '@/modules/crm/application/opportunity-service'
import Link from 'next/link'

export const metadata = {
  title: 'الصفقات والفرص | مبيعات ZOOMA',
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  OPEN: { label: 'مفتوحة', color: 'bg-blue-900/30 text-blue-300 border-blue-800' },
  ON_HOLD: { label: 'معلقة', color: 'bg-amber-900/30 text-amber-300 border-amber-800' },
  WON: { label: 'فوز', color: 'bg-green-900/30 text-green-300 border-green-800' },
  LOST: { label: 'خسارة', color: 'bg-red-900/30 text-red-400 border-red-800' },
  CANCELLED: { label: 'ملغية', color: 'bg-slate-800/50 text-slate-400 border-slate-700' },
}

export default async function SalesDealsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string; scope?: string }>
}) {
  const ctx = await requireSalesContext('sales.opportunities.read')
  const sp = await searchParams
  const page = sp.page ? parseInt(sp.page, 10) : 1
  const status = sp.status ?? 'OPEN'
  const scope = sp.scope ?? 'mine'

  const result = await listOpportunities(ctx.tenantId, {
    page,
    status,
    ...(scope === 'mine' ? { assignedAgentId: ctx.userId } : {}),
  })

  const buildUrl = (params: Record<string, string | undefined>) => {
    const p = new URLSearchParams()
    const merged = { page: '1', status, scope, ...params }
    Object.entries(merged).forEach(([k, v]) => { if (v) p.set(k, v) })
    return `/sales/deals?${p.toString()}`
  }

  const totalPipelineMinor = result.opportunities.reduce((s, o) => s + o.estimatedValueMinor, 0)

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">الصفقات والفرص</h1>
          <p className="text-slate-400 text-sm mt-1">
            {result.total} فرصة •{' '}
            <span className="text-violet-300">
              {(totalPipelineMinor / 100).toLocaleString('ar-SA')} SAR إجمالي خط الأنابيب
            </span>
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3">
        <div className="flex gap-2">
          {['mine', 'all'].map((s) => (
            <Link key={s} href={buildUrl({ scope: s, page: '1' })}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                scope === s ? 'bg-violet-600 text-white border-violet-600' : 'bg-slate-800/50 text-slate-400 border-slate-700 hover:text-white'
              }`}>
              {s === 'mine' ? 'فرصي' : 'الكل'}
            </Link>
          ))}
        </div>
        <div className="flex gap-2 flex-wrap">
          {[undefined, 'OPEN', 'ON_HOLD', 'WON', 'LOST'].map((s) => (
            <Link key={s ?? 'all'} href={buildUrl({ status: s, page: '1' })}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                status === s ? 'bg-violet-600 text-white border-violet-600' : 'bg-slate-800/50 text-slate-400 border-slate-700 hover:text-white'
              }`}>
              {s ? (STATUS_LABELS[s]?.label ?? s) : 'الكل'}
            </Link>
          ))}
        </div>
      </div>

      <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
        {result.opportunities.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">💼</div>
            <p className="text-slate-400 text-sm">لا توجد فرص بهذه الفلاتر.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-slate-800/40 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 text-slate-400 font-medium">الفرصة</th>
                  <th className="px-4 py-3 text-slate-400 font-medium hidden md:table-cell">المرحلة</th>
                  <th className="px-4 py-3 text-slate-400 font-medium hidden md:table-cell">القيمة المتوقعة</th>
                  <th className="px-4 py-3 text-slate-400 font-medium">الحالة</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {result.opportunities.map((opp) => {
                  const statusInfo = STATUS_LABELS[opp.status] ?? { label: opp.status, color: 'bg-slate-800 text-slate-400 border-slate-700' }
                  return (
                    <tr key={opp.id} className="hover:bg-slate-700/20 transition-colors group">
                      <td className="px-4 py-3">
                        <div className="font-medium text-white">{opp.title}</div>
                        {opp.lead && (
                          <div className="text-xs text-slate-400 mt-0.5">{opp.lead.companyName}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="text-xs text-slate-400">
                          {(opp as { pipelineStage?: { nameAr: string } | null }).pipelineStage?.nameAr ?? '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="text-violet-300 text-xs font-medium">
                          {(opp.estimatedValueMinor / 100).toLocaleString('ar-SA')} {opp.currency}
                        </span>
                        <div className="text-xs text-slate-500 mt-0.5">{opp.probabilityPercent}%</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${statusInfo.color}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/sales/deals/${opp.id}`}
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
