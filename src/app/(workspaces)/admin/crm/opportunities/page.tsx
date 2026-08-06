import { requireAdminContext } from '@/modules/auth/application/admin-context'
import { getAdminOpportunities } from '@/modules/admin/application/admin-services'
import { listPipelineStages } from '@/modules/crm/application/opportunity-service'
import Link from 'next/link'

export const metadata = {
  title: 'فرص المبيعات | ZOOMA Admin',
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  OPEN: { label: 'مفتوحة', color: 'bg-blue-900/30 text-blue-300 border-blue-800' },
  ON_HOLD: { label: 'معلقة', color: 'bg-amber-900/30 text-amber-300 border-amber-800' },
  WON: { label: 'مغلقة كسبت', color: 'bg-green-900/30 text-green-300 border-green-800' },
  LOST: { label: 'مغلقة خسرت', color: 'bg-red-900/30 text-red-400 border-red-800' },
}

export default async function OpportunitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string }>
}) {
  const ctx = await requireAdminContext({ permission: 'admin.crm.read' })
  const sp = await searchParams
  const page = sp.page ? parseInt(sp.page, 10) : 1
  const status = sp.status

  const result = await getAdminOpportunities(ctx, page, { status })
  const stages = await listPipelineStages(ctx.internalTenantId)

  const buildUrl = (params: Record<string, string | undefined>) => {
    const p = new URLSearchParams()
    const merged = { page: '1', status, ...params }
    Object.entries(merged).forEach(([k, v]) => { if (v) p.set(k, v) })
    return `/admin/crm/opportunities?${p.toString()}`
  }

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">فرص المبيعات والصفقات</h1>
          <p className="text-slate-400 text-sm mt-1">{result.total} صفقة إجمالاً في النظام</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/crm" className="px-4 py-2 bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-300 rounded-lg text-sm transition-colors">
            العملاء المحتملين
          </Link>
        </div>
      </div>

      {/* Pipeline Stage Summary Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {stages.map((stage) => {
          // Count opportunities in this stage
          const count = result.opportunities.filter((o) => o.pipelineStage?.code === stage.code).length
          const totalValue = result.opportunities
            .filter((o) => o.pipelineStage?.code === stage.code)
            .reduce((sum, o) => sum + o.estimatedValueMinor, 0)

          return (
            <div key={stage.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <span className="text-xs text-slate-400 font-medium block truncate">{stage.nameAr}</span>
              <span className="text-xs text-slate-500 mt-1 block">{count} فرص</span>
              <span className="text-sm font-bold text-violet-300 mt-2 block">
                {(totalValue / 100).toLocaleString('ar-SA')} SAR
              </span>
            </div>
          )
        })}
      </div>

      {/* Filter Tabs */}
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

      {/* Opportunities List */}
      <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
        {result.opportunities.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-slate-400 text-sm">لا يوجد فرص مبيعات حالياً.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-slate-800/40 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 text-slate-400 font-medium">الفرصة / الشركة</th>
                  <th className="px-4 py-3 text-slate-400 font-medium">المرحلة</th>
                  <th className="px-4 py-3 text-slate-400 font-medium">القيمة المتوقعة</th>
                  <th className="px-4 py-3 text-slate-400 font-medium">الحالة</th>
                  <th className="px-4 py-3 text-slate-400 font-medium hidden lg:table-cell">المسؤول</th>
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
                      <td className="px-4 py-3">
                        <span className="text-xs text-slate-300 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                          {opp.pipelineStage?.nameAr ?? '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-violet-300">
                        {(opp.estimatedValueMinor / 100).toLocaleString('ar-SA')} {opp.currency}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${statusInfo.color}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <span className="text-xs text-slate-400">{opp.assignedAgent?.name ?? '—'}</span>
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/admin/crm/opportunities/${opp.id}`}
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

      {/* Pagination */}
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
