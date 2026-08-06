import { requireSalesContext } from '@/modules/auth/application/sales-context'
import { getLeadById } from '@/modules/crm/application/lead-service'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export const metadata = {
  title: 'تفاصيل العميل المحتمل | مبيعات ZOOMA',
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

export default async function SalesLeadDetailPage({
  params,
}: {
  params: Promise<{ leadId: string }>
}) {
  const ctx = await requireSalesContext('sales.leads.read')
  const { leadId } = await params

  const lead = await getLeadById(ctx.tenantId, leadId)
  if (!lead) notFound()

  // Authorization check: Make sure sales agent is only accessing assigned leads
  if (lead.assignedAgentId !== ctx.userId) {
    return (
      <div className="p-8 text-center bg-slate-900 border border-slate-850 rounded-xl" dir="rtl">
        <p className="text-red-400 text-sm">عذراً، لا تملك صلاحية للوصول لهذا العميل المحتمل.</p>
      </div>
    )
  }

  const statusInfo = STATUS_LABELS[lead.status] ?? { label: lead.status, color: 'bg-slate-800 text-slate-400 border-slate-700' }

  return (
    <div className="space-y-6 text-right" dir="rtl">
      <div className="text-xs text-slate-400">
        <Link href="/sales/leads" className="hover:text-white transition-colors">قائمة عملائي</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-300">{lead.companyName}</span>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900 p-6 rounded-xl border border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white">{lead.companyName}</h1>
            <span className={`text-xs px-2 py-0.5 rounded-full border ${statusInfo.color}`}>
              {statusInfo.label}
            </span>
          </div>
          <p className="text-slate-400 text-sm mt-1">{lead.contactName}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-white border-b border-slate-800 pb-2">بيانات العميل</h2>
            <div className="space-y-3 text-sm">
              <div>
                <span className="text-slate-400 block text-xs">البريد الإلكتروني</span>
                <span className="text-slate-200">{lead.email ?? '—'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">رقم الهاتف</span>
                <span className="text-slate-200">{lead.phone ?? '—'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">المصدر</span>
                <span className="text-slate-200">{lead.source}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h2 className="text-sm font-bold text-white mb-4 border-b border-slate-800 pb-2">التحديثات والنشاطات</h2>
            {lead.activities.length === 0 ? (
              <p className="text-slate-500 text-xs py-4 text-center">لا توجد نشاطات حالياً.</p>
            ) : (
              <div className="relative border-r border-slate-800 pr-6 space-y-6">
                {lead.activities.map((act) => (
                  <div key={act.id} className="relative group">
                    <div className="absolute right-[-29px] top-1.5 w-3 h-3 rounded-full bg-slate-800 border-2 border-violet-500" />
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <span className="text-sm font-medium text-white">{act.summary}</span>
                        <span className="text-xs text-slate-500">{new Date(act.occurredAt).toLocaleString('ar-SA')}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
