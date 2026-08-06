import { requireAdminContext } from '@/modules/auth/application/admin-context'
import { getSalesPerformanceSummary } from '@/modules/crm/application/commission-service'
import { prisma } from '@/lib/db/prisma'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export const metadata = {
  title: 'أداء مندوب المبيعات | ZOOMA Admin',
}

export default async function SalesAgentDetailPage({
  params,
}: {
  params: Promise<{ agentId: string }>
}) {
  const ctx = await requireAdminContext({ permission: 'admin.sales_agents.read' })
  const { agentId } = await params

  const agent = await prisma.user.findUnique({
    where: { id: agentId },
    select: { id: true, name: true, email: true },
  })
  if (!agent) notFound()

  // Performance summary for last 30 days
  // eslint-disable-next-line react-hooks/purity
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  const performance = await getSalesPerformanceSummary(ctx.internalTenantId, agentId, thirtyDaysAgo, new Date())

  // Retrieve commission accruals for agent
  const accruals = await prisma.commissionAccrual.findMany({
    where: { agentId, tenantId: ctx.internalTenantId },
    orderBy: { createdAt: 'desc' },
    take: 20,
  })

  return (
    <div className="space-y-6" dir="rtl">
      {/* Breadcrumbs */}
      <div className="text-xs text-slate-400">
        <Link href="/admin/sales-agents" className="hover:text-white transition-colors">فريق المبيعات</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-300">{agent.name}</span>
      </div>

      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
        <h1 className="text-2xl font-bold text-white">{agent.name}</h1>
        <p className="text-slate-400 text-sm mt-1">{agent.email}</p>
      </div>

      {/* Performance Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <span className="text-xs text-slate-400 block">العملاء المحتملين (آخر ٣٠ يوم)</span>
          <span className="text-2xl font-bold text-white block mt-1">{performance.leadsAssigned}</span>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <span className="text-xs text-slate-400 block">الصفقات الرابحة</span>
          <span className="text-2xl font-bold text-green-400 block mt-1">{performance.opportunitiesWon}</span>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <span className="text-xs text-slate-400 block">إجمالي الإيرادات المحققة</span>
          <span className="text-2xl font-bold text-violet-300 block mt-1">
            {(performance.revenueWonMinor / 100).toLocaleString('ar-SA')} SAR
          </span>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <span className="text-xs text-slate-400 block">العمولات المستحقة والمدفوعة</span>
          <span className="text-lg font-bold text-emerald-400 block mt-1">
            {(performance.commissionPaidMinor / 100).toLocaleString('ar-SA')} SAR (مدفوع)
          </span>
          <span className="text-xs text-amber-300 block">
            {(performance.commissionPendingMinor / 100).toLocaleString('ar-SA')} SAR (معلق)
          </span>
        </div>
      </div>

      {/* Commissions list */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-sm font-bold text-white mb-4 border-b border-slate-800 pb-2">سجل العمليات والعمولات</h2>
        {accruals.length === 0 ? (
          <p className="text-slate-500 text-xs py-4 text-center">لا يوجد عمولات مسجلة.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-slate-800/40 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-2 text-slate-400">النوع</th>
                  <th className="px-4 py-2 text-slate-400">القيمة</th>
                  <th className="px-4 py-2 text-slate-400">الحالة</th>
                  <th className="px-4 py-2 text-slate-400">تاريخ الاستحقاق</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {accruals.map((accrual) => (
                  <tr key={accrual.id} className="hover:bg-slate-700/20 transition-colors">
                    <td className="px-4 py-3 text-xs">{accrual.sourceType}</td>
                    <td className="px-4 py-3 font-semibold text-violet-300">
                      {(accrual.amountMinor / 100).toLocaleString('ar-SA')} {accrual.currency}
                    </td>
                    <td className="px-4 py-3 text-xs">{accrual.status}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {new Date(accrual.createdAt).toLocaleDateString('ar-SA')}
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
