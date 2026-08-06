import { requireSalesContext } from '@/modules/auth/application/sales-context'
import { getSalesPerformanceSummary } from '@/modules/crm/application/commission-service'
import Link from 'next/link'

export const metadata = {
  title: 'الأداء والتقارير | مبيعات ZOOMA',
}

export default async function SalesPerformancePage() {
  const ctx = await requireSalesContext('sales.workspace.read')

  // eslint-disable-next-line react-hooks/purity
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  const performance = await getSalesPerformanceSummary(ctx.tenantId, ctx.userId, thirtyDaysAgo, new Date())

  return (
    <div className="space-y-6 text-right" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold text-white">أدائي ومؤشرات الأداء (KPIs)</h1>
        <p className="text-slate-400 text-sm mt-1">تتبع تحقيق أهداف المبيعات والعمولات المسجلة</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <span className="text-xs text-slate-400 block">العملاء المعينون</span>
          <span className="text-3xl font-bold text-white block mt-2">{performance.leadsAssigned}</span>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <span className="text-xs text-slate-400 block">نسبة التواصل الفعال</span>
          <span className="text-3xl font-bold text-violet-300 block mt-2">
            {performance.leadsAssigned > 0 ? Math.round((performance.leadsContacted / performance.leadsAssigned) * 100) : 0}%
          </span>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <span className="text-xs text-slate-400 block">الصفقات المغلقة رابحة</span>
          <span className="text-3xl font-bold text-green-400 block mt-2">{performance.opportunitiesWon}</span>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <span className="text-xs text-slate-400 block">إجمالي عمولات الشهر</span>
          <span className="text-3xl font-bold text-emerald-400 block mt-2">
            {((performance.commissionPaidMinor + performance.commissionPendingMinor) / 100).toLocaleString('ar-SA')} SAR
          </span>
        </div>
      </div>
    </div>
  )
}
