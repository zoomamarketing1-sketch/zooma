import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { prisma } from "@/lib/db/prisma"
import Link from "next/link"
import { CreditCard, Eye, ChevronLeft, Calendar } from "lucide-react"

export const metadata = { title: "الاشتراكات | ZOOMA Admin" }

const subStatusMap: Record<string, { label: string; class: string }> = {
  DRAFT: { label: 'مسودة', class: 'text-slate-400 bg-slate-500/10 border-slate-500/20' },
  TRIALING: { label: 'تجريبي', class: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
  ACTIVE: { label: 'نشط', class: 'text-green-400 bg-green-500/10 border-green-500/20' },
  PAUSED: { label: 'موقوف مؤقتاً', class: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
  PAST_DUE: { label: 'متأخر الدفع', class: 'text-orange-400 bg-orange-500/10 border-orange-500/20' },
  CANCEL_PENDING: { label: 'إلغاء معلق', class: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' },
  CANCELLED: { label: 'ملغي', class: 'text-red-400 bg-red-500/10 border-red-500/20' },
  EXPIRED: { label: 'منتهي', class: 'text-slate-500 bg-slate-700/10 border-slate-700/20' },
}

export default async function AdminSubscriptionsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  await requireAdminContext({ permission: 'admin.subscriptions.read' })
  const sp = await searchParams
  const page = parseInt(sp.page || '1', 10)
  const pageSize = 20

  const [subs, total] = await Promise.all([
    prisma.subscription.findMany({
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        tenant: true,
        packageVersion: { include: { package: true } }
      }
    }),
    prisma.subscription.count()
  ])

  const totalPages = Math.ceil(total / pageSize)

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div>
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 mb-1">
          اشتراكات العملاء
        </h2>
        <p className="text-sm text-slate-400">إدارة ومراقبة دورات حياة اشتراكات الشركات والعملاء وتعديل حالاتها.</p>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
        {subs.length === 0 ? (
          <div className="p-16 text-center text-slate-400 flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
              <CreditCard className="w-8 h-8 opacity-50" />
            </div>
            <span className="text-lg font-medium text-white mb-1">لا توجد اشتراكات مسجلة</span>
            <p className="text-sm text-slate-500">سيتم تفعيل الاشتراكات تلقائياً فور إسناد باقات للعملاء.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/5 text-slate-300 font-semibold">
                  <th className="py-4 px-6">العميل / الشركة</th>
                  <th className="py-4 px-6">باقة الخدمة</th>
                  <th className="py-4 px-6">دورة الفوترة</th>
                  <th className="py-4 px-6">تاريخ الانتهاء</th>
                  <th className="py-4 px-6">الحالة</th>
                  <th className="py-4 px-6 text-left">الخيارات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {subs.map((sub) => {
                  const badge = subStatusMap[sub.status]
                  const pkgName = sub.packageVersion?.package?.nameAr || 'باقة مخصصة'
                  const billingInt = sub.billingInterval === 'MONTHLY' ? 'شهري' 
                                   : sub.billingInterval === 'QUARTERLY' ? 'ربع سنوي' 
                                   : sub.billingInterval === 'ANNUAL' ? 'سنوي' : 'مخصص'

                  return (
                    <tr key={sub.id} className="hover:bg-white/5 transition-colors group">
                      <td className="py-4 px-6">
                        <Link href={`/admin/clients/${sub.tenantId}`} className="font-bold text-white hover:text-indigo-400 transition-colors">
                          {sub.tenant.name}
                        </Link>
                      </td>
                      <td className="py-4 px-6 text-slate-300">
                        {pkgName}
                        {sub.packageVersion && (
                          <span className="text-xs text-slate-500 font-mono ml-1.5">V{sub.packageVersion.versionNumber}</span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-slate-300">
                        {billingInt}
                      </td>
                      <td className="py-4 px-6 font-mono text-xs text-slate-400">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-500" />
                          <span>{new Date(sub.currentPeriodEnd).toLocaleDateString('ar-SA')}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        {badge && (
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border ${badge.class}`}>
                            {badge.label}
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-left">
                        <Link
                          href={`/admin/subscriptions/${sub.id}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white transition-all px-3 py-1.5 rounded-lg group-hover:border-indigo-500/30"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>عرض وتعديل</span>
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

        {totalPages > 1 && (
          <div className="p-4 border-t border-white/10 flex items-center justify-between gap-4">
            <span className="text-xs text-slate-400">صفحة {page} من {totalPages}</span>
            <div className="flex gap-2">
              {page > 1 && (
                <Link href={`/admin/subscriptions?page=${page - 1}`} className="text-xs bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 px-3 py-1.5 rounded-xl transition-all">
                  السابق
                </Link>
              )}
              {page < totalPages && (
                <Link href={`/admin/subscriptions?page=${page + 1}`} className="text-xs bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 px-3 py-1.5 rounded-xl transition-all">
                  التالي
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
