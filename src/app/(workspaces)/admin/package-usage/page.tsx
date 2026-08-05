import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { prisma } from "@/lib/db/prisma"
import Link from "next/link"
import { Gauge, Eye, ChevronLeft, Calendar } from "lucide-react"

export default async function AdminPackageUsagePage() {
  await requireAdminContext({ permission: 'admin.dashboard.read' })

  const usagePeriods = await prisma.usagePeriod.findMany({
    orderBy: { periodStart: 'desc' },
    include: {
      tenant: true,
      subscription: {
        include: {
          packageVersion: {
            include: { package: true }
          }
        }
      },
      metrics: true
    },
    take: 50
  })

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div>
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 mb-1">
          استهلاك الباقات (Package Usage)
        </h2>
        <p className="text-sm text-slate-400">مراقبة حدود الاستهلاك، مساحات التخزين، الميزات المتاحة وتجاوزات الحدود للشركات المشتركة.</p>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
        {usagePeriods.length === 0 ? (
          <div className="p-16 text-center text-slate-400 flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
              <Gauge className="w-8 h-8 opacity-50" />
            </div>
            <span className="text-lg font-medium text-white mb-1">لا توجد سجلات استهلاك</span>
            <p className="text-sm text-slate-500">سيتم إنشاء فترات الاستهلاك تلقائياً عند تسجيل وتفعيل الاشتراكات.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/5 text-slate-300 font-semibold">
                  <th className="py-4 px-6">العميل / الشركة</th>
                  <th className="py-4 px-6">الباقة المشتركة</th>
                  <th className="py-4 px-6">فترة الاستهلاك</th>
                  <th className="py-4 px-6">الميزات المراقبة</th>
                  <th className="py-4 px-6">الحالة</th>
                  <th className="py-4 px-6 text-left">الخيارات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {usagePeriods.map((period) => {
                  const pkgName = period.subscription?.packageVersion?.package?.nameAr || 'باقة مخصصة'
                  const statusLabel = period.status === 'OPEN' ? 'مفتوح' : 'مغلق / مفوتر'
                  
                  return (
                    <tr key={period.id} className="hover:bg-white/5 transition-colors group">
                      <td className="py-4 px-6 font-bold text-white">
                        {period.tenant.name}
                      </td>
                      <td className="py-4 px-6 text-slate-300">
                        {pkgName}
                      </td>
                      <td className="py-4 px-6 font-mono text-xs text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-500" />
                          <span>{new Date(period.periodStart).toLocaleDateString('ar-SA')} - {new Date(period.periodEnd).toLocaleDateString('ar-SA')}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 font-mono text-xs text-slate-300">
                        {period.metrics.length} ميزة مراقبة
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border ${
                          period.status === 'OPEN' 
                            ? 'bg-green-500/10 text-green-400 border-green-500/20' 
                            : 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                        }`}>
                          {statusLabel}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-left">
                        <Link
                          href={`/admin/package-usage/${period.id}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white transition-all px-3 py-1.5 rounded-lg group-hover:border-indigo-500/30"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>تفاصيل الاستهلاك</span>
                          <ChevronLeft className="w-3.5 h-3.5 ml-[-4px]" />
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
