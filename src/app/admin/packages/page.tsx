import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { prisma } from "@/lib/db/prisma"

export default async function AdminPackagesPage() {
  await requireAdminContext({ permission: 'admin.dashboard.read' })

  const packages = await prisma.servicePackageVersion.findMany({
    orderBy: { effectiveDate: 'desc' },
    include: { package: true },
    take: 50
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold tracking-tight text-white">إدارة الباقات (Packages)</h1>
      </div>

      <div className="bg-slate-900 shadow rounded-lg border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-800 text-right">
            <thead className="bg-slate-950">
              <tr>
                <th scope="col" className="px-6 py-3 text-sm font-semibold text-slate-300">اسم الباقة</th>
                <th scope="col" className="px-6 py-3 text-sm font-semibold text-slate-300">النسخة</th>
                <th scope="col" className="px-6 py-3 text-sm font-semibold text-slate-300">الحالة</th>
                <th scope="col" className="px-6 py-3 text-sm font-semibold text-slate-300">تاريخ الإنشاء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-900">
              {packages.map(pkg => (
                <tr key={pkg.id} className="hover:bg-slate-800 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{pkg.package.nameAr}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">{pkg.versionNumber}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      pkg.package.status === 'ARCHIVED' ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'
                    }`}>
                      {pkg.package.status === 'ARCHIVED' ? 'موقوفة' : 'نشطة'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">
                    {pkg.effectiveDate.toLocaleDateString('ar-SA')}
                  </td>
                </tr>
              ))}
              {packages.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-sm text-slate-500">
                    لا توجد باقات لعرضها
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
