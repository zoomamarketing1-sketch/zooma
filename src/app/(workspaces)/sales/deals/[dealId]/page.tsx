import { requireSalesContext } from '@/modules/auth/application/sales-context'
import { getOpportunityById } from '@/modules/crm/application/opportunity-service'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export const metadata = {
  title: 'تفاصيل الفرصة | مبيعات ZOOMA',
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  OPEN: { label: 'مفتوحة', color: 'bg-blue-900/30 text-blue-300 border-blue-800' },
  ON_HOLD: { label: 'معلقة', color: 'bg-amber-900/30 text-amber-300 border-amber-800' },
  WON: { label: 'مغلقة كسبت', color: 'bg-green-900/30 text-green-300 border-green-800' },
  LOST: { label: 'مغلقة خسرت', color: 'bg-red-900/30 text-red-400 border-red-800' },
  CANCELLED: { label: 'ملغية', color: 'bg-slate-800/50 text-slate-400 border-slate-700' },
}

export default async function SalesDealDetailPage({
  params,
}: {
  params: Promise<{ dealId: string }>
}) {
  const ctx = await requireSalesContext('sales.opportunities.read')
  const { dealId } = await params

  const opp = await getOpportunityById(ctx.tenantId, dealId)
  if (!opp) notFound()

  // Authorization check
  if (opp.assignedAgentId !== ctx.userId) {
    return (
      <div className="p-8 text-center bg-slate-900 border border-slate-850 rounded-xl" dir="rtl">
        <p className="text-red-400 text-sm">عذراً، لا تملك صلاحية للوصول لهذه الفرصة.</p>
      </div>
    )
  }

  const statusInfo = STATUS_LABELS[opp.status] ?? { label: opp.status, color: 'bg-slate-800 text-slate-400 border-slate-700' }

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Breadcrumb */}
      <div className="text-xs text-slate-400">
        <Link href="/sales/deals" className="hover:text-white transition-colors">قائمة الصفقات</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-300">{opp.title}</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900 p-6 rounded-xl border border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white">{opp.title}</h1>
            <span className={`text-xs px-2 py-0.5 rounded-full border ${statusInfo.color}`}>
              {statusInfo.label}
            </span>
          </div>
          {opp.lead && (
            <p className="text-slate-400 text-sm mt-1">{opp.lead.companyName}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-white border-b border-slate-800 pb-2">بيانات الصفقة</h2>
            <div className="space-y-3 text-sm">
              <div>
                <span className="text-slate-400 block text-xs">القيمة المتوقعة</span>
                <span className="text-violet-300 font-bold">{(opp.estimatedValueMinor / 100).toLocaleString('ar-SA')} {opp.currency}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">درجة الاحتمالية</span>
                <span className="text-slate-200">{opp.probabilityPercent}%</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">المرحلة</span>
                <span className="text-slate-200">{opp.pipelineStage?.nameAr ?? '—'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h2 className="text-sm font-bold text-white mb-4 border-b border-slate-800 pb-2">عروض الأسعار</h2>
            {opp.quotes.length === 0 ? (
              <p className="text-slate-500 text-xs py-4 text-center">لا توجد عروض أسعار.</p>
            ) : (
              <div className="space-y-3">
                {opp.quotes.map((q) => (
                  <div key={q.id} className="flex justify-between items-center bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="font-mono text-xs text-violet-300">{q.quoteNumber}</span>
                    <span className="text-xs text-slate-400">{q.status}</span>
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
