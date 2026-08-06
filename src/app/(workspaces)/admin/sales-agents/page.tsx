import { requireAdminContext } from '@/modules/auth/application/admin-context'
import { prisma } from '@/lib/db/prisma'
import Link from 'next/link'

export const metadata = {
  title: 'مندوبي المبيعات | ZOOMA Admin',
}

export default async function SalesAgentsPage() {
  const ctx = await requireAdminContext({ permission: 'admin.sales_agents.read' })

  // Find all users who are members of this internal tenant
  const memberships = await prisma.membership.findMany({
    where: { tenantId: ctx.internalTenantId, active: true },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          _count: {
            select: {
              assignedLeads: { where: { deletedAt: null } },
              assignedOpportunities: { where: { status: 'WON' } },
            },
          },
        },
      },
    },
  })

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold text-white">فريق ومندوبي المبيعات</h1>
        <p className="text-slate-400 text-sm mt-1">عرض أداء مندوبي المبيعات ونسب تحقيق الأهداف</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-right text-sm">
          <thead className="bg-slate-800/40 border-b border-slate-800">
            <tr>
              <th className="px-4 py-3 text-slate-400 font-medium">الاسم</th>
              <th className="px-4 py-3 text-slate-400 font-medium">البريد الإلكتروني</th>
              <th className="px-4 py-3 text-slate-400 font-medium">العملاء المحتملين</th>
              <th className="px-4 py-3 text-slate-400 font-medium">الصفقات الناجحة</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 text-slate-300">
            {memberships.map(({ user }) => (
              <tr key={user.id} className="hover:bg-slate-700/20 transition-colors">
                <td className="px-4 py-3 text-white font-medium">{user.name}</td>
                <td className="px-4 py-3 text-slate-400">{user.email}</td>
                <td className="px-4 py-3">{user._count.assignedLeads} عميل</td>
                <td className="px-4 py-3 text-green-400 font-semibold">{user._count.assignedOpportunities} صفقة</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/sales-agents/${user.id}`} className="text-xs text-violet-400 hover:text-violet-300">
                    عرض الأداء التفصيلي ←
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
