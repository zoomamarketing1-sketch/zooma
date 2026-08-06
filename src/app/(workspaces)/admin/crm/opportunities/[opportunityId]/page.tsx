import { requireAdminContext } from '@/modules/auth/application/admin-context'
import { getOpportunityById } from '@/modules/crm/application/opportunity-service'
import { prisma } from '@/lib/db/prisma'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export const metadata = {
  title: 'تفاصيل الفرصة | ZOOMA Admin',
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  OPEN: { label: 'مفتوحة', color: 'bg-blue-900/30 text-blue-300 border-blue-800' },
  ON_HOLD: { label: 'معلقة', color: 'bg-amber-900/30 text-amber-300 border-amber-800' },
  WON: { label: 'مغلقة كسبت', color: 'bg-green-900/30 text-green-300 border-green-800' },
  LOST: { label: 'مغلقة خسرت', color: 'bg-red-900/30 text-red-400 border-red-800' },
  CANCELLED: { label: 'ملغية', color: 'bg-slate-800/50 text-slate-400 border-slate-700' },
}

export default async function OpportunityDetailPage({
  params,
}: {
  params: Promise<{ opportunityId: string }>
}) {
  const ctx = await requireAdminContext({ permission: 'admin.crm.read' })
  const { opportunityId } = await params

  const opp = await getOpportunityById(ctx.internalTenantId, opportunityId)
  if (!opp) notFound()

  const statusInfo = STATUS_LABELS[opp.status] ?? { label: opp.status, color: 'bg-slate-800 text-slate-400 border-slate-700' }

  return (
    <div className="space-y-6" dir="rtl">
      {/* Breadcrumb */}
      <div className="text-xs text-slate-400">
        <Link href="/admin/crm/opportunities" className="hover:text-white transition-colors">الفرص والصفقات</Link>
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
        {/* Opp Details */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-white border-b border-slate-800 pb-2">بيانات الفرصة</h2>
            <div className="space-y-3 text-sm">
              <div>
                <span className="text-slate-400 block text-xs">القيمة المتوقعة</span>
                <span className="text-violet-300 font-bold">{(opp.estimatedValueMinor / 100).toLocaleString('ar-SA')} {opp.currency}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">نسبة الاحتمالية</span>
                <span className="text-slate-200">{opp.probabilityPercent}%</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">المرحلة الحالية</span>
                <span className="text-slate-200">{opp.pipelineStage?.nameAr ?? '—'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">تاريخ الإغلاق المتوقع</span>
                <span className="text-slate-200">
                  {opp.expectedCloseDate ? new Date(opp.expectedCloseDate).toLocaleDateString('ar-SA') : '—'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">المندوب المسؤول</span>
                <span className="text-slate-200">{opp.assignedAgent?.name ?? 'غير معين'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quotes & Activities */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quotes Section */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h2 className="text-sm font-bold text-white border-b border-slate-800 pb-4 mb-4">عروض الأسعار المرتبطة</h2>
            {opp.quotes.length === 0 ? (
              <p className="text-slate-500 text-xs py-2">لا يوجد عروض أسعار لهذه الفرصة بعد.</p>
            ) : (
              <div className="space-y-3">
                {opp.quotes.map((q) => (
                  <div key={q.id} className="flex justify-between items-center bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="font-mono text-xs text-violet-300">{q.quoteNumber}</span>
                    <span className="text-xs text-slate-400">{q.status}</span>
                    <Link href={`/admin/quotes/${q.id}`} className="text-xs text-violet-400 hover:underline">عرض العرض</Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Activity Timeline */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h2 className="text-sm font-bold text-white border-b border-slate-800 pb-4 mb-4">النشاطات والتحديثات</h2>
            {opp.activities.length === 0 ? (
              <p className="text-slate-500 text-xs py-4 text-center">لا توجد نشاطات مسجلة.</p>
            ) : (
              <div className="relative border-r border-slate-800 pr-6 space-y-6">
                {opp.activities.map((act) => (
                  <div key={act.id} className="relative group">
                    <div className="absolute right-[-29px] top-1.5 w-3 h-3 rounded-full bg-slate-800 border-2 border-violet-500" />
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <span className="text-sm font-medium text-white">{act.summary}</span>
                        <span className="text-xs text-slate-500">{new Date(act.occurredAt).toLocaleString('ar-SA')}</span>
                      </div>
                      {act.details && (
                        <p className="text-xs text-slate-400 mt-1 bg-slate-950 p-2.5 rounded-lg">{act.details}</p>
                      )}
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
