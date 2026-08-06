import { requireAdminContext } from '@/modules/auth/application/admin-context'
import { getSalesReport, getFinancialReport } from '@/modules/reporting/application/reporting-service'
import { ArrowRight, Target, DollarSign, Users, FileText } from 'lucide-react'
import Link from 'next/link'

export const metadata = {
  title: 'تقارير المبيعات والمالية | لوحة الإدارة',
}

export default async function SalesReportPage() {
  const context = await requireAdminContext({ permission: 'admin.reports.read' })

  const [sales, financial] = await Promise.all([
    getSalesReport(context.internalTenantId),
    getFinancialReport(context.internalTenantId),
  ])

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

  const translateInvoiceStatus = (status: string) => {
    switch (status) {
      case 'DRAFT': return 'مسودة'
      case 'FINALIZED': return 'نهائية'
      case 'SENT': return 'مرسلة'
      case 'PARTIALLY_PAID': return 'مدفوعة جزئياً'
      case 'PAID': return 'مدفوعة'
      case 'OVERDUE': return 'متأخرة'
      case 'VOID': return 'ملغاة'
      default: return status
    }
  }

  return (
    <div className="space-y-8 text-right" dir="rtl">
      {/* Header */}
      <div>
        <Link href="/admin/reports" className="inline-flex items-center gap-1 text-xs text-indigo-400 font-bold hover:underline mb-2">
          <ArrowRight className="h-3 w-3" />
          العودة للوحة التقارير
        </Link>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">تقارير المبيعات والمالية</h1>
        <p className="text-zinc-400 text-sm mt-1">تحليل مفصل لإيرادات الاشتراكات، قمع المبيعات، والفرص الجارية.</p>
      </div>

      {/* Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 shadow-sm text-center">
          <span className="text-zinc-400 text-xs font-bold block mb-1">الإيرادات المتكررة المقدرة (MRR)</span>
          <span className="text-2xl font-extrabold text-emerald-400">{formatSAR(financial.estimatedMrrMinor)}</span>
        </div>
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 shadow-sm text-center">
          <span className="text-zinc-400 text-xs font-bold block mb-1">إجمالي الصفقات المغلقة الرابحة</span>
          <span className="text-2xl font-extrabold text-white">{formatSAR(sales.totalWonRevenueMinor)}</span>
        </div>
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 shadow-sm text-center">
          <span className="text-zinc-400 text-xs font-bold block mb-1">الاشتراكات النشطة</span>
          <span className="text-2xl font-extrabold text-purple-400">{financial.activeSubscriptionsCount}</span>
        </div>
      </div>

      {/* Funnel and Pipeline details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Leads distribution */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-lg">العملاء المحتملون (Leads)</h3>
              <p className="text-xs text-zinc-400">معدل تحويل قمع المبيعات: {sales.conversionRate}%</p>
            </div>
          </div>

          <div className="space-y-4">
            {sales.leads.length === 0 ? (
              <div className="text-zinc-500 text-sm py-4 text-center">لا يوجد عملاء محتملون حالياً</div>
            ) : (
              sales.leads.map(lead => (
                <div key={lead.status} className="flex justify-between items-center py-2 border-b border-zinc-850">
                  <span className="text-zinc-300 font-medium text-sm">{translateLeadStatus(lead.status)}</span>
                  <span className="text-white font-bold text-sm">{lead.count} عميل</span>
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
              <h3 className="font-bold text-white text-lg">الفرص المفتوحة والصفقات</h3>
              <p className="text-xs text-zinc-400">حالة الفرص الجارية والمغلقة.</p>
            </div>
          </div>

          <div className="space-y-4">
            {sales.opportunities.length === 0 ? (
              <div className="text-zinc-500 text-sm py-4 text-center">لا توجد فرص مسجلة حالياً</div>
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

        {/* Invoices summaries */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-lg">الفواتير والتحصيل</h3>
              <p className="text-xs text-zinc-400">إجمالي المبالغ المفصلة بحسب حالة الفواتير.</p>
            </div>
          </div>

          <div className="space-y-4">
            {financial.invoices.length === 0 ? (
              <div className="text-zinc-500 text-sm py-4 text-center">لا توجد فواتير مسجلة حالياً</div>
            ) : (
              financial.invoices.map(inv => (
                <div key={inv.status} className="flex justify-between items-center py-2 border-b border-zinc-850">
                  <span className="text-zinc-300 font-medium text-sm">{translateInvoiceStatus(inv.status)}</span>
                  <div className="text-right">
                    <span className="text-white font-bold text-sm block">{formatSAR(inv.totalMinor)}</span>
                    <span className="text-zinc-500 text-[10px] block">العدد: {inv.count}</span>
                  </div>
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
              <h3 className="font-bold text-white text-lg">عروض الأسعار (Quotes)</h3>
              <p className="text-xs text-zinc-400">توزيع عروض الأسعار الصادرة للعملاء.</p>
            </div>
          </div>

          <div className="space-y-4">
            {sales.quotes.length === 0 ? (
              <div className="text-zinc-500 text-sm py-4 text-center">لا توجد عروض أسعار مسجلة حالياً</div>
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
