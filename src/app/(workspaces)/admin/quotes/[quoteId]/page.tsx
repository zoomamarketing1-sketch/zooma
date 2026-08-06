import { requireAdminContext } from '@/modules/auth/application/admin-context'
import { getQuoteById } from '@/modules/crm/application/quote-service'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export const metadata = {
  title: 'تفاصيل عرض السعر | ZOOMA Admin',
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

export default async function AdminQuoteDetailPage({
  params,
}: {
  params: Promise<{ quoteId: string }>
}) {
  const ctx = await requireAdminContext({ permission: 'admin.quotes.read' })
  const { quoteId } = await params

  const quote = await getQuoteById(ctx.internalTenantId, quoteId)
  if (!quote) notFound()

  const statusInfo = STATUS_LABELS[quote.status] ?? { label: quote.status, color: 'bg-slate-800 text-slate-400 border-slate-700' }

  return (
    <div className="space-y-6" dir="rtl">
      {/* Breadcrumb */}
      <div className="text-xs text-slate-400">
        <Link href="/admin/quotes" className="hover:text-white transition-colors">عروض الأسعار</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-300">عرض رقم {quote.quoteNumber}</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900 p-6 rounded-xl border border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-white">عرض سعر #{quote.quoteNumber}</h1>
            <span className={`text-xs px-2 py-0.5 rounded-full border ${statusInfo.color}`}>
              {statusInfo.label}
            </span>
          </div>
          {quote.lead && (
            <p className="text-slate-400 text-sm mt-1">{quote.lead.companyName}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main items version list */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-4">
              <h2 className="text-sm font-bold text-white">بنود عرض السعر (الإصدار الحالي)</h2>
              <span className="text-xs text-slate-400 bg-slate-800 px-2 py-1 rounded">
                إصدار {quote.currentVersion?.versionNumber}
              </span>
            </div>

            <div className="space-y-4">
              {quote.currentVersion?.lineItems.map((item) => (
                <div key={item.id} className="flex justify-between items-center bg-slate-950 p-4 rounded-lg border border-slate-850">
                  <div>
                    <span className="text-sm font-medium text-white block">{item.descriptionAr}</span>
                    <span className="text-xs text-slate-500 block mt-0.5">{item.descriptionEn}</span>
                    <span className="text-xs text-slate-400 mt-1 block">الكمية: {item.quantity}</span>
                  </div>
                  <div className="text-left">
                    <span className="text-sm font-bold text-violet-300">
                      {(item.totalMinor / 100).toLocaleString('ar-SA')} {quote.currency}
                    </span>
                    <span className="text-[10px] text-slate-500 block mt-0.5">
                      سعر الوحدة: {(item.unitPriceMinor / 100).toLocaleString('ar-SA')}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Totals Summary */}
            <div className="border-t border-slate-800 mt-6 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-400">
                <span>المجموع الفرعي:</span>
                <span>{(quote.currentVersion?.subtotalMinor ?? 0) / 100} {quote.currency}</span>
              </div>
              {quote.currentVersion?.discountMinor ? (
                <div className="flex justify-between text-red-400">
                  <span>الخصم:</span>
                  <span>-{(quote.currentVersion.discountMinor) / 100} {quote.currency}</span>
                </div>
              ) : null}
              {quote.currentVersion?.taxMinor ? (
                <div className="flex justify-between text-slate-400">
                  <span>الضريبة المضافة:</span>
                  <span>{(quote.currentVersion.taxMinor) / 100} {quote.currency}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-white font-bold text-base border-t border-slate-800 pt-2">
                <span>الإجمالي:</span>
                <span className="text-violet-300">{(quote.currentVersion?.totalMinor ?? 0) / 100} {quote.currency}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Version History & Decisions */}
        <div className="lg:col-span-1 space-y-6">
          {/* Version history */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h2 className="text-sm font-bold text-white border-b border-slate-800 pb-2 mb-4">سجل الإصدارات</h2>
            <div className="space-y-3">
              {quote.versions.map((ver) => (
                <div key={ver.id} className="flex justify-between items-center text-xs text-slate-400">
                  <span>إصدار {ver.versionNumber}</span>
                  <span className="font-medium text-violet-300">{(ver.totalMinor / 100).toLocaleString('ar-SA')} {quote.currency}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
