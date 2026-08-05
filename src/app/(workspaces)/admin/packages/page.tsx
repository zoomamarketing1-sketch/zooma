import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { prisma } from "@/lib/db/prisma"
import Link from "next/link"
import { Package, Plus, ChevronLeft, Eye, ShieldAlert } from "lucide-react"

export default async function AdminPackagesPage() {
  await requireAdminContext({ permission: 'admin.dashboard.read' })

  const packages = await prisma.servicePackage.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      versions: {
        orderBy: { versionNumber: 'desc' },
        take: 1
      }
    }
  })

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 mb-1">
            باقات الخدمات (Service Packages)
          </h2>
          <p className="text-sm text-slate-400">إنشاء وإدارة باقات الخدمات والأسعار وحدود الاستهلاك.</p>
        </div>
        <Link
          href="/admin/packages/new"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-sm font-semibold px-5 py-3 rounded-xl transition-all shadow-lg shadow-indigo-500/20 hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة باقة جديدة</span>
        </Link>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
        {packages.length === 0 ? (
          <div className="p-16 text-center text-slate-400 flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
              <Package className="w-8 h-8 opacity-50" />
            </div>
            <span className="text-lg font-medium text-white mb-1">لا توجد باقات خدمات مسجلة</span>
            <p className="text-sm text-slate-500 max-w-sm">ابدأ بإنشاء أول باقة خدمات للعملاء وحدد الأسعار والحدود المتاحة.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/5 text-slate-300 font-semibold">
                  <th className="py-4 px-6">رمز الباقة</th>
                  <th className="py-4 px-6">اسم الباقة</th>
                  <th className="py-4 px-6">الرؤية</th>
                  <th className="py-4 px-6">أحدث نسخة</th>
                  <th className="py-4 px-6">الحالة</th>
                  <th className="py-4 px-6 text-left">الخيارات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {packages.map((pkg) => {
                  const latestVersion = pkg.versions[0];
                  return (
                    <tr key={pkg.id} className="hover:bg-white/5 transition-colors group">
                      <td className="py-4 px-6 font-mono text-xs font-semibold text-indigo-300">
                        {pkg.key}
                      </td>
                      <td className="py-4 px-6">
                        <div className="font-bold text-white text-base">{pkg.nameAr}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{pkg.nameEn}</div>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${
                          pkg.visibility === 'PUBLIC' 
                            ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' 
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        }`}>
                          {pkg.visibility === 'PUBLIC' ? 'عام' : 'داخلي فقط'}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-mono text-sm text-slate-300">
                        {latestVersion ? `V${latestVersion.versionNumber}` : '—'}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${
                          pkg.status === 'ACTIVE'
                            ? 'bg-green-500/10 text-green-400 border-green-500/20'
                            : pkg.status === 'DRAFT'
                            ? 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                            : 'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}>
                          {pkg.status === 'ACTIVE' ? 'نشط' : pkg.status === 'DRAFT' ? 'مسودة' : 'مؤرشف'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-left">
                        <Link
                          href={`/admin/packages/${pkg.id}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white transition-all px-3 py-1.5 rounded-lg group-hover:border-indigo-500/30"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>عرض التفاصيل</span>
                          <ChevronLeft className="w-3.5 h-3.5 ml-[-4px]" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
