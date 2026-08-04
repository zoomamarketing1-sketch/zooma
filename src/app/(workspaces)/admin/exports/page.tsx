import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { prisma } from "@/lib/db/prisma"

export default async function AdminExportsPage() {
  await requireAdminContext({ permission: 'admin.dashboard.read' })

  const jobs = await prisma.exportJob.findMany({
    orderBy: { requestedAt: 'desc' },
    take: 50,
    include: { tenant: true }
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold tracking-tight text-white">سجل التصدير (Exports Log)</h1>
      </div>

      <div className="bg-slate-900 shadow rounded-lg border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-800 text-right">
            <thead className="bg-slate-950">
              <tr>
                <th scope="col" className="px-6 py-3 text-sm font-semibold text-slate-300">معرف الطلب</th>
                <th scope="col" className="px-6 py-3 text-sm font-semibold text-slate-300">العميل</th>
                <th scope="col" className="px-6 py-3 text-sm font-semibold text-slate-300">النوع</th>
                <th scope="col" className="px-6 py-3 text-sm font-semibold text-slate-300">طالب التصدير</th>
                <th scope="col" className="px-6 py-3 text-sm font-semibold text-slate-300">الحالة</th>
                <th scope="col" className="px-6 py-3 text-sm font-semibold text-slate-300">الوقت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-900">
              {jobs.map(job => (
                <tr key={job.id} className="hover:bg-slate-800 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400 font-mono">{job.id.slice(-8)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{job.tenant.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{job.exportType}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">{job.requestedBy}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      job.status === 'COMPLETED' ? 'bg-green-500/10 text-green-400' :
                      job.status === 'FAILED' ? 'bg-red-500/10 text-red-400' :
                      'bg-blue-500/10 text-blue-400'
                    }`}>
                      {job.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">
                    {job.requestedAt.toLocaleString('ar-SA')}
                  </td>
                </tr>
              ))}
              {jobs.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500">
                    لا توجد عمليات تصدير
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
