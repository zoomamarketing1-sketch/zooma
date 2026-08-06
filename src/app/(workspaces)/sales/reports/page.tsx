import { requireSalesContext } from '@/modules/auth/application/sales-context'
import { getSalesReport } from '@/modules/reporting/application/reporting-service'
import { Target, Users, FileText } from 'lucide-react'

export const metadata = {
  title: 'تقرير مبيعاتي | لوحة المبيعات',
}

export default async function SalesPersonalReportPage() {
  const context = await requireSalesContext('sales.workspace.read')
  const sales = await getSalesReport(context.tenantId, { agentId: context.userId })

  const formatSAR = (minor: number) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'SAR',
      maximumFractionDigits: 0
    }).format(minor / 100)
  }

  const translateLeadStatus = (status: string) => {
    switch (status) {
      case 'NEW': return 'جديد'
      case 'CONTACTED': return 'تم التواصل'
      case 'QUALIFYING': return 'قيد التأهيل'
      case 'QUALIFIED': return 'مؤهل'
      case 'UNQUALIFIED': return 'غير مؤهل'
      case 'CONVERTED': return 'متحول لفرصة'
      case 'LOST': return 'مفقود'
      case 'ARCHIVED': return 'مؤرشف'
      default: return status
    }
  }

  return (
    <div className="space-y-8 text-right" dir="rtl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">تقرير المبيعات الشخصي</h1>
        <p className="text-zinc-400 text-sm mt-1">تحليل مفصل لأدائك الشخصي وقمع المبيعات الخاص بك.</p>
      </div>

      {/* Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 shadow-sm text-center">
          <span className="text-zinc-400 text-xs font-bold block mb-1">إجمالي الصفقات التي كسبتها</span>
          <span className="text-2xl font-extrabold text-emerald-400">{formatSAR(sales.totalWonRevenueMinor)}</span>
        </div>
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 shadow-sm text-center">
          <span className="text-zinc-400 text-xs font-bold block mb-1">الصفقات المكتملة</span>
          <span className="text-2xl font-extrabold text-white">{sales.totalWonCount} صفقة</span>
        </div>
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 shadow-sm text-center">
          <span className="text-zinc-400 text-xs font-bold block mb-1">معدل تحويل العملاء الخاص بك</span>
          <span className="text-2xl font-extrabold text-indigo-400">{sales.conversionRate}%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Leads distribution */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-lg">العملاء المحتملون المسندون إليك</h3>
              <p className="text-xs text-zinc-400">توزيع العملاء المحتملين بحسب الحالة.</p>
            </div>
          </div>

          <div className="space-y-4">
            {sales.leads.length === 0 ? (
              <div className="text-zinc-500 text-sm py-4 text-center">لا توجد عملاء محتملون مسندون إليك حالياً</div>
            ) : (
              sales.leads.map(lead => (
                <div key={lead.status} className="flex justify-between items-center py-2 border-b border-zinc-850">
                  <span className="text-zinc-300 font-medium text-sm">{translateLeadStatus(lead.status)}</span>
                  <span className="text-white font-bold text-sm">{lead.count} عملاء</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Opportunities distribution */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Target className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-lg">الفرص والصفقات</h3>
              <p className="text-xs text-zinc-400">حالة صفقاتك الجارية والمغلقة.</p>
            </div>
          </div>

          <div className="space-y-4">
            {sales.opportunities.length === 0 ? (
              <div className="text-zinc-500 text-sm py-4 text-center">لا توجد فرص مسندة إليك حالياً</div>
            ) : (
              sales.opportunities.map(opp => (
                <div key={opp.status} className="flex justify-between items-center py-2 border-b border-zinc-850">
                  <span className="text-zinc-300 font-medium text-sm">
                    {opp.status === 'OPEN' ? 'مفتوحة' : opp.status === 'WON' ? 'رابحة' : opp.status === 'LOST' ? 'خاسرة' : opp.status}
                  </span>
                  <span className="text-white font-bold text-sm">{opp.count} صفقة</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quotes summaries */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-zinc-500/10 text-zinc-400 border border-zinc-500/20">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-lg">عروض الأسعار الصادرة منك</h3>
              <p className="text-xs text-zinc-400">توزيع عروض الأسعار التي قمت بإنشائها.</p>
            </div>
          </div>

          <div className="space-y-4">
            {sales.quotes.length === 0 ? (
              <div className="text-zinc-500 text-sm py-4 text-center">لا توجد عروض أسعار مسجلة باسمك</div>
            ) : (
              sales.quotes.map(quote => (
                <div key={quote.status} className="flex justify-between items-center py-2 border-b border-zinc-850">
                  <span className="text-zinc-300 font-medium text-sm">
                    {quote.status === 'DRAFT' ? 'مسودة' : quote.status === 'SENT' ? 'مرسلة' : quote.status === 'ACCEPTED' ? 'مقبولة' : quote.status}
                  </span>
                  <span className="text-white font-bold text-sm">{quote.count} عرض</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
