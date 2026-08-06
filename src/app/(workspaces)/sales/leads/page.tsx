import { requireSalesContext } from '@/modules/auth/application/sales-context'
import { listLeads } from '@/modules/crm/application/lead-service'
import Link from 'next/link'

export const metadata = {
  title: 'العملاء المحتملين | مبيعات ZOOMA',
  description: 'إدارة وتتبع العملاء المحتملين المعينين لك',
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  NEW: { label: 'جديد', color: 'bg-blue-900/30 text-blue-300 border-blue-800' },
  CONTACTED: { label: 'تواصل', color: 'bg-indigo-900/30 text-indigo-300 border-indigo-800' },
  QUALIFYING: { label: 'تأهيل', color: 'bg-violet-900/30 text-violet-300 border-violet-800' },
  QUALIFIED: { label: 'مؤهل', color: 'bg-purple-900/30 text-purple-300 border-purple-800' },
  UNQUALIFIED: { label: 'غير مؤهل', color: 'bg-slate-800/50 text-slate-400 border-slate-700' },
  CONVERTED: { label: 'محوّل', color: 'bg-green-900/30 text-green-300 border-green-800' },
  LOST: { label: 'خسارة', color: 'bg-red-900/30 text-red-400 border-red-800' },
}

const SOURCE_LABELS: Record<string, string> = {
  INSTAGRAM: 'إنستغرام', FACEBOOK: 'فيسبوك', WHATSAPP: 'واتساب',
  WEBSITE: 'الموقع', REFERRAL: 'إحالة', OUTBOUND: 'صادر',
  EVENT: 'فعالية', PARTNER: 'شريك', OTHER: 'أخرى',
}

export default async function SalesLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string; scope?: string }>
}) {
  const ctx = await requireSalesContext('sales.leads.read')
  const sp = await searchParams
  const page = sp.page ? parseInt(sp.page, 10) : 1
  const status = sp.status
  const scope = sp.scope ?? 'mine'

  const result = await listLeads(ctx.tenantId, {
    page,
    status,
    ...(scope === 'mine' ? { assignedAgentId: ctx.userId } : {}),
  })

  const buildUrl = (params: Record<string, string | undefined>) => {
    const p = new URLSearchParams()
    const merged = { page: '1', status, scope, ...params }
    Object.entries(merged).forEach(([k, v]) => { if (v) p.set(k, v) })
    return `/sales/leads?${p.toString()}`
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">العملاء المحتملين</h1>
          <p className="text-slate-400 text-sm mt-1">{result.total} عميل محتمل</p>
        </div>
      </div>

      {/* Scope + Status filters */}
      <div className="flex flex-col gap-3">
        <div className="flex gap-2">
          {['mine', 'all'].map((s) => (
            <Link key={s} href={buildUrl({ scope: s, page: '1' })}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                scope === s ? 'bg-violet-600 text-white border-violet-600' : 'bg-slate-800/50 text-slate-400 border-slate-700 hover:text-white'
              }`}>
              {s === 'mine' ? 'العملاء المعينون لي' : 'جميع العملاء'}
            </Link>
          ))}
        </div>
        <div className="flex gap-2 flex-wrap">
          {[undefined, 'NEW', 'CONTACTED', 'QUALIFYING', 'QUALIFIED', 'LOST'].map((s) => (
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
        {result.leads.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">🎯</div>
            <p className="text-slate-400 text-sm">لا يوجد عملاء محتملين بهذه الفلاتر.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-slate-800/40 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 text-slate-400 font-medium">الشركة / جهة الاتصال</th>
                  <th className="px-4 py-3 text-slate-400 font-medium hidden md:table-cell">المصدر</th>
                  <th className="px-4 py-3 text-slate-400 font-medium hidden md:table-cell">القيمة</th>
                  <th className="px-4 py-3 text-slate-400 font-medium">الحالة</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {result.leads.map((lead) => {
                  const statusInfo = STATUS_LABELS[lead.status] ?? { label: lead.status, color: 'bg-slate-800 text-slate-400 border-slate-700' }
                  return (
                    <tr key={lead.id} className="hover:bg-slate-700/20 transition-colors group">
                      <td className="px-4 py-3">
                        <div className="font-medium text-white">{lead.companyName}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{lead.contactName}</div>
                        {lead.email && <div className="text-xs text-slate-500">{lead.email}</div>}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-400 hidden md:table-cell">
                        {SOURCE_LABELS[lead.source] ?? lead.source}
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        {lead.estimatedValueMinor > 0 ? (
                          <span className="text-violet-300 text-xs font-medium">
                            {(lead.estimatedValueMinor / 100).toLocaleString('ar-SA')} {lead.currency}
                          </span>
                        ) : <span className="text-slate-600 text-xs">—</span>}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${statusInfo.color}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/sales/leads/${lead.id}`}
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
