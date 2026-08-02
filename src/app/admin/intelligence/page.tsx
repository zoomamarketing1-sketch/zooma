import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { prisma } from "@/lib/db/prisma"
import Link from "next/link"

export default async function AdminIntelligencePage() {
  await requireAdminContext({ permission: 'admin.dashboard.read' })

  // Get latest snapshot per tenant
  const snapshots = await prisma.clientIntelligenceSnapshot.findMany({
    orderBy: { generatedAt: 'desc' },
    distinct: ['tenantId'],
    include: { tenant: true }
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold tracking-tight text-white">ذكاء العملاء (Client Intelligence)</h1>
      </div>

      <div className="bg-slate-900 shadow rounded-lg border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-800 text-right">
            <thead className="bg-slate-950">
              <tr>
                <th scope="col" className="px-6 py-3 text-sm font-semibold text-slate-300">العميل</th>
                <th scope="col" className="px-6 py-3 text-sm font-semibold text-slate-300">مؤشر الصحة</th>
                <th scope="col" className="px-6 py-3 text-sm font-semibold text-slate-300">التفاعل</th>
                <th scope="col" className="px-6 py-3 text-sm font-semibold text-slate-300">الإنجاز</th>
                <th scope="col" className="px-6 py-3 text-sm font-semibold text-slate-300">تاريخ التحديث</th>
                <th scope="col" className="px-6 py-3 text-sm font-semibold text-slate-300"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-900">
              {snapshots.map(snapshot => (
                <tr key={snapshot.id} className="hover:bg-slate-800 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                    {snapshot.tenant.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      snapshot.healthBand === 'CRITICAL' ? 'bg-red-500/10 text-red-400' :
                      snapshot.healthBand === 'AT_RISK' ? 'bg-orange-500/10 text-orange-400' :
                      snapshot.healthBand === 'HEALTHY' ? 'bg-green-500/10 text-green-400' :
                      'bg-slate-500/10 text-slate-400'
                    }`}>
                      {snapshot.healthBand}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">{snapshot.engagementScore}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">{snapshot.deliveryScore}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">
                    {snapshot.snapshotDate.toLocaleDateString('ar-SA')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-left text-sm font-medium">
                    <Link href={`/admin/clients/${snapshot.tenantId}/intelligence`} className="text-blue-400 hover:text-blue-300">
                      التفاصيل
                    </Link>
                  </td>
                </tr>
              ))}
              {snapshots.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500">
                    لا توجد بيانات لعرضها
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
