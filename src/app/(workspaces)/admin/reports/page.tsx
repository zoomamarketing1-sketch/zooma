import { requireAdminContext } from '@/modules/auth/application/admin-context'
import { getOperationalReport, getSalesReport, getFinancialReport } from '@/modules/reporting/application/reporting-service'
import Link from 'next/link'
import { Briefcase, Target, LineChart, TrendingUp, Users, DollarSign } from 'lucide-react'

export const metadata = {
  title: 'التقارير والإحصائيات | لوحة الإدارة',
}

export default async function ReportsPage() {
  const context = await requireAdminContext({ permission: 'admin.reports.read' })

  // Fetch summary data for highlight cards
  const [operational, sales, financial] = await Promise.all([
    getOperationalReport(context.internalTenantId),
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

  const activeProjectsCount = operational.projects.find(p => p.status === 'ACTIVE')?.count ?? 0

  return (
    <div className="space-y-8 text-right" dir="rtl">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">التقارير والإحصائيات</h1>
        <p className="text-zinc-400 text-sm mt-1">نظرة شاملة ومؤشرات أداء حول عمليات ومبيعات ومالية المنصة.</p>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400">إجمالي المبيعات (WON)</span>
            <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <DollarSign className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-white">{formatSAR(sales.totalWonRevenueMinor)}</span>
          </div>
        </div>

        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400">معدل تحويل العملاء</span>
            <span className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-white">{sales.conversionRate}%</span>
          </div>
        </div>

        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400">المشاريع النشطة</span>
            <span className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
              <Briefcase className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-white">{activeProjectsCount} مشروع</span>
          </div>
        </div>

        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400">الاشتراكات النشطة</span>
            <span className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <LineChart className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-white">{financial.activeSubscriptionsCount} اشتراك</span>
          </div>
        </div>
      </div>

      {/* Reports Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/admin/reports/operational" className="group block bg-zinc-900/40 hover:bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 transition-all shadow-sm relative overflow-hidden">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mb-5 border border-blue-500/20 group-hover:scale-105 transition-transform">
            <Briefcase className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-white mb-2 group-hover:text-indigo-400 transition-colors">تقارير العمليات</h2>
          <p className="text-zinc-400 text-sm leading-relaxed mb-4">
            تحليل تفصيلي لحالة المشاريع، كفاءة الدعم الفني، طلبات المراجعة، والتسليمات الجارية.
          </p>
          <span className="text-xs text-indigo-400 font-bold group-hover:underline">عرض التقرير الكامل &larr;</span>
        </Link>

        <Link href="/admin/reports/sales" className="group block bg-zinc-900/40 hover:bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 transition-all shadow-sm relative overflow-hidden">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-5 border border-emerald-500/20 group-hover:scale-105 transition-transform">
            <Target className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-white mb-2 group-hover:text-indigo-400 transition-colors">تقارير المبيعات والمالية</h2>
          <p className="text-zinc-400 text-sm leading-relaxed mb-4">
            تحليل قمع المبيعات، الفرص الحالية، وحالة الفواتير والإيرادات المتكررة (MRR).
          </p>
          <span className="text-xs text-indigo-400 font-bold group-hover:underline">عرض التقرير الكامل &larr;</span>
        </Link>

        <Link href="/admin/reports/performance" className="group block bg-zinc-900/40 hover:bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 transition-all shadow-sm relative overflow-hidden">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center mb-5 border border-purple-500/20 group-hover:scale-105 transition-transform">
            <Users className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-white mb-2 group-hover:text-indigo-400 transition-colors">أداء مندوبي المبيعات</h2>
          <p className="text-zinc-400 text-sm leading-relaxed mb-4">
            تقييم إنتاجية الفريق ومندوبي المبيعات، ومتابعة تحويل العملاء والعمولات المستحقة.
          </p>
          <span className="text-xs text-indigo-400 font-bold group-hover:underline">عرض التقرير الكامل &larr;</span>
        </Link>
      </div>
    </div>
  )
}
