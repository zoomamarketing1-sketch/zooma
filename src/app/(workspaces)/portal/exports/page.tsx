import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"

export default async function PortalExportsPage() {
  const context = await requireClientPortalContext()

  const exportsList = await prisma.exportJob.findMany({
    where: { tenantId: context.tenant.id },
    orderBy: { requestedAt: 'desc' },
    take: 20
  })

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold tracking-tight text-white">تصدير البيانات</h1>
        <form action={async () => {
          'use server'
          // Example action for requesting export - in reality this would be connected to ExportService
        }}>
          <button type="submit" disabled className="bg-blue-600 opacity-50 cursor-not-allowed hover:bg-blue-500 text-white px-4 py-2 rounded-md text-sm font-medium">
            طلب تصدير جديد (قريباً)
          </button>
        </form>
      </div>

      <div className="bg-slate-900 shadow rounded-lg border border-slate-800 overflow-hidden">
        <table className="min-w-full divide-y divide-slate-800 text-right">
          <thead className="bg-slate-950">
            <tr>
              <th scope="col" className="px-6 py-3 text-sm font-semibold text-slate-300">تاريخ الطلب</th>
              <th scope="col" className="px-6 py-3 text-sm font-semibold text-slate-300">النوع</th>
              <th scope="col" className="px-6 py-3 text-sm font-semibold text-slate-300">الحالة</th>
              <th scope="col" className="px-6 py-3 text-sm font-semibold text-slate-300">تحميل</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-slate-900">
            {exportsList.map(job => (
              <tr key={job.id} className="hover:bg-slate-800 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">
                  {job.requestedAt.toLocaleString('ar-SA')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{job.exportType}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    job.status === 'COMPLETED' ? 'bg-green-500/10 text-green-400' :
                    job.status === 'FAILED' ? 'bg-red-500/10 text-red-400' :
                    'bg-blue-500/10 text-blue-400'
                  }`}>
                    {job.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  {job.status === 'COMPLETED' ? (
                    <a href="#" className="text-blue-400 hover:text-blue-300 cursor-pointer">
                      تنزيل الملف
                    </a>
                  ) : (
                    <span className="text-slate-600">-</span>
                  )}
                </td>
              </tr>
            ))}
            {exportsList.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-sm text-slate-500">
                  لا توجد عمليات تصدير سابقة
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
