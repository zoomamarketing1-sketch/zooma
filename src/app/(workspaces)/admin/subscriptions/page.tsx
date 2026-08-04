import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { getAdminSubscriptions } from "@/modules/admin/application/admin-services"
import Link from "next/link"

export const metadata = { title: "الاشتراكات | ZOOMA Admin" }

const subStatusMap: Record<string, { label: string; class: string }> = {
  ACTIVE: { label: 'نشط', class: 'text-green-400 bg-green-500/10 border-green-500/20' },
  CANCELLED: { label: 'ملغي', class: 'text-red-400 bg-red-500/10 border-red-500/20' },
  PAST_DUE: { label: 'متأخر', class: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
  TRIAL: { label: 'تجريبي', class: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
}

export default async function AdminSubscriptionsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const ctx = await requireAdminContext({ permission: 'admin.subscriptions.read' })
  const sp = await searchParams
  const page = parseInt(sp.page || '1', 10)
  const { subs, total, totalPages } = await getAdminSubscriptions(ctx, page)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-100">الاشتراكات</h2>
        <p className="text-sm text-slate-400">{total} اشتراك</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        {subs.length === 0 ? (
          <div className="p-12 text-center text-slate-500">لا توجد اشتراكات.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-800/40">
                <th className="text-right py-3 px-4 font-medium text-slate-400">العميل</th>
                <th className="text-right py-3 px-4 font-medium text-slate-400">الخطة</th>
                <th className="text-right py-3 px-4 font-medium text-slate-400 hidden md:table-cell">السعر</th>
                <th className="text-right py-3 px-4 font-medium text-slate-400 hidden md:table-cell">انتهاء الدورة</th>
                <th className="text-right py-3 px-4 font-medium text-slate-400">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {subs.map(sub => {
                const badge = subStatusMap[sub.status]
                return (
                  <tr key={sub.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4">
                      <Link href={`/admin/clients/${sub.tenantId}`} className="text-slate-200 hover:text-purple-400 transition-colors">
                        {sub.tenant.name}
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-slate-300">{sub.plan.name}</td>
                    <td className="py-3 px-4 text-slate-400 hidden md:table-cell dir-ltr">
                      {sub.plan.price.toString()} {sub.plan.currency}
                    </td>
                    <td className="py-3 px-4 text-slate-500 text-xs hidden md:table-cell">
                      {new Date(sub.currentPeriodEnd).toLocaleDateString('ar-SA')}
                    </td>
                    <td className="py-3 px-4">
                      {badge && <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${badge.class}`}>{badge.label}</span>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-800 flex items-center justify-between gap-4">
            <span className="text-xs text-slate-500">صفحة {page} من {totalPages}</span>
            <div className="flex gap-2">
              {page > 1 && <Link href={`/admin/subscriptions?page=${page - 1}`} className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-md transition-colors">السابق</Link>}
              {page < totalPages && <Link href={`/admin/subscriptions?page=${page + 1}`} className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-md transition-colors">التالي</Link>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
