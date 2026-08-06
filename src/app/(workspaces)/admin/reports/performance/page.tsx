import { requireAdminContext } from '@/modules/auth/application/admin-context'
import { getAgentPerformanceReport } from '@/modules/reporting/application/reporting-service'
import { ArrowRight, Award, ShieldAlert } from 'lucide-react'
import Link from 'next/link'

export const metadata = {
  title: 'أداء مندوبي المبيعات | لوحة الإدارة',
}

export default async function PerformanceReportPage() {
  const context = await requireAdminContext({ permission: 'admin.reports.read' })
  const agentsPerformance = await getAgentPerformanceReport(context.internalTenantId)

  const formatSAR = (minor: number) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'SAR',
      maximumFractionDigits: 0
    }).format(minor / 100)
  }

  return (
    <div className="space-y-8 text-right" dir="rtl">
      {/* Header */}
      <div>
        <Link href="/admin/reports" className="inline-flex items-center gap-1 text-xs text-indigo-400 font-bold hover:underline mb-2">
          <ArrowRight className="h-3 w-3" />
          العودة للوحة التقارير
        </Link>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">أداء مندوبي المبيعات</h1>
        <p className="text-zinc-400 text-sm mt-1">متابعة أداء ومبيعات فريق المبيعات والعمولات المسجلة والمستحقة.</p>
      </div>

      {/* Agents Performance Table */}
      <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-6 overflow-hidden">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-lg">تحليل أداء الفريق</h3>
            <p className="text-xs text-zinc-400">إحصائيات تفصيلية ومقارنة بين وكلاء المبيعات.</p>
          </div>
        </div>

        {agentsPerformance.length === 0 ? (
          <div className="text-zinc-500 text-sm py-12 text-center flex flex-col items-center justify-center gap-2">
            <ShieldAlert className="h-8 w-8 stroke-1 text-zinc-700" />
            لا توجد حسابات مبيعات مسجلة في النظام حالياً
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-400 text-xs font-bold uppercase tracking-wider">
                  <th className="pb-3 pt-2 px-4">الاسم البريدي</th>
                  <th className="pb-3 pt-2 px-4 text-center">العملاء المحتملين (تأهيل)</th>
                  <th className="pb-3 pt-2 px-4 text-center">الصفقات الرابحة</th>
                  <th className="pb-3 pt-2 px-4 text-center">قيمة المبيعات</th>
                  <th className="pb-3 pt-2 px-4 text-center">عمولات مستحقة</th>
                  <th className="pb-3 pt-2 px-4 text-center">عمولات معلقة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-850 text-sm text-zinc-300">
                {agentsPerformance.map(agent => (
                  <tr key={agent.id} className="hover:bg-zinc-850/20 transition-colors">
                    <td className="py-4 px-4 font-bold text-white">
                      <div>{agent.name || 'غير محدد'}</div>
                      <div className="text-[10px] text-zinc-500 font-normal">{agent.email}</div>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className="font-bold text-zinc-200">{agent.assignedLeadsCount}</span>
                      <span className="text-zinc-500 text-xs"> (تحويل {agent.convertedLeadsCount})</span>
                    </td>
                    <td className="py-4 px-4 text-center font-bold text-zinc-200">
                      {agent.wonOpportunitiesCount}
                    </td>
                    <td className="py-4 px-4 text-center font-bold text-emerald-400">
                      {formatSAR(agent.wonOpportunitiesValueMinor)}
                    </td>
                    <td className="py-4 px-4 text-center font-bold text-emerald-500">
                      {formatSAR(agent.commissionEarnedMinor)}
                    </td>
                    <td className="py-4 px-4 text-center font-bold text-yellow-500">
                      {formatSAR(agent.commissionPendingMinor)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
