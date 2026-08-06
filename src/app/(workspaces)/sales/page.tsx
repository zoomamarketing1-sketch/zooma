import { requireSalesContext } from '@/modules/auth/application/sales-context'
import { getSalesPerformanceSummary } from '@/modules/crm/application/commission-service'
import { listFollowUps } from '@/modules/crm/application/follow-up-service'
import Link from 'next/link'

export const metadata = {
  title: 'لوحة التحكم | مبيعات ZOOMA',
}

export default async function SalesPage() {
  const ctx = await requireSalesContext('sales.workspace.read')

  // eslint-disable-next-line react-hooks/purity
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  const performance = await getSalesPerformanceSummary(ctx.tenantId, ctx.userId, thirtyDaysAgo, new Date())

  // Get active follow-ups
  const followUps = await listFollowUps(ctx.userId, { status: 'SCHEDULED' })

  return (
    <div className="space-y-6 text-right" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold text-white">لوحة المبيعات</h1>
        <p className="text-slate-400 text-sm mt-1">مرحباً بك مجدداً. إليك نظرة عامة على أداء مبيعاتك.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <span className="text-xs text-slate-400 block">العملاء المحتملين (آخر ٣٠ يوم)</span>
          <span className="text-2xl font-bold text-white block mt-1">{performance.leadsAssigned}</span>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <span className="text-xs text-slate-400 block">الصفقات الرابحة</span>
          <span className="text-2xl font-bold text-green-400 block mt-1">{performance.opportunitiesWon}</span>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <span className="text-xs text-slate-400 block">الإيرادات المحققة</span>
          <span className="text-2xl font-bold text-violet-300 block mt-1">
            {(performance.revenueWonMinor / 100).toLocaleString('ar-SA')} SAR
          </span>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <span className="text-xs text-slate-400 block">العمولات المستحقة (مدفوعة)</span>
          <span className="text-2xl font-bold text-emerald-400 block mt-1">
            {(performance.commissionPaidMinor / 100).toLocaleString('ar-SA')} SAR
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Follow Ups Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-800">
              <h2 className="text-sm font-bold text-white">المتابعات القادمة اليوم</h2>
              <Link href="/sales/follow-ups" className="text-xs text-violet-400 hover:text-violet-300">عرض الكل ←</Link>
            </div>
            {followUps.followUps.length === 0 ? (
              <p className="text-slate-500 text-xs py-4 text-center">لا توجد متابعات مجدولة.</p>
            ) : (
              <div className="space-y-3">
                {followUps.followUps.slice(0, 5).map((f) => (
                  <div key={f.id} className="flex justify-between items-center bg-slate-950 p-3 rounded-lg border border-slate-850">
                    <div>
                      <span className="text-xs font-bold text-white block">
                        {f.lead?.companyName ?? f.opportunity?.title}
                      </span>
                      <span className="text-[10px] text-slate-500 block mt-0.5">
                        {new Date(f.scheduledAt!).toLocaleString('ar-SA')} • {f.type}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400 truncate max-w-[200px]">{f.notes}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Shortcuts column */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-3">
            <h2 className="text-sm font-bold text-white mb-2">روابط سريعة</h2>
            <Link href="/sales/leads" className="block text-center w-full py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors">
              إدارة عملائي المحتملين
            </Link>
            <Link href="/sales/deals" className="block text-center w-full py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors">
              خط أنابيب الصفقات
            </Link>
            <Link href="/sales/quotes" className="block text-center w-full py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors">
              عروض الأسعار
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
