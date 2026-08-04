import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { getAdminInvoices } from "@/modules/admin/application/admin-services"
import Link from "next/link"


export const metadata = { title: "الفواتير | ZOOMA Admin" }

const statusMap: Record<string, { label: string; class: string }> = {
  PAID: { label: 'مدفوعة', class: 'text-green-400 bg-green-500/10 border-green-500/20' },
  PENDING: { label: 'معلقة', class: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
  OVERDUE: { label: 'متأخرة', class: 'text-red-400 bg-red-500/10 border-red-500/20' },
  CANCELLED: { label: 'ملغية', class: 'text-slate-500 bg-slate-700/10 border-slate-700/20' },
}

export default async function AdminInvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string }>
}) {
  const ctx = await requireAdminContext({ permission: 'admin.invoices.read' })
  const sp = await searchParams
  const page = parseInt(sp.page || '1', 10)
  const { invoices, total, totalPages } = await getAdminInvoices(ctx, page, sp.status)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">الفواتير</h2>
          <p className="text-sm text-slate-400">{total} فاتورة</p>
        </div>
        <form className="flex gap-2">
          <select name="status" defaultValue={sp.status || ''} className="bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
            <option value="">كل الحالات</option>
            <option value="PENDING">معلقة</option>
            <option value="PAID">مدفوعة</option>
            <option value="OVERDUE">متأخرة</option>
          </select>
          <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">تصفية</button>
        </form>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        {invoices.length === 0 ? (
          <div className="p-12 text-center text-slate-500">لا توجد فواتير.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-800/40">
                <th className="text-right py-3 px-4 font-medium text-slate-400">رقم الفاتورة</th>
                <th className="text-right py-3 px-4 font-medium text-slate-400 hidden md:table-cell">العميل</th>
                <th className="text-right py-3 px-4 font-medium text-slate-400">المبلغ</th>
                <th className="text-right py-3 px-4 font-medium text-slate-400 hidden md:table-cell">تاريخ الاستحقاق</th>
                <th className="text-right py-3 px-4 font-medium text-slate-400">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {invoices.map(inv => {
                const badge = statusMap[inv.status]
                return (
                  <tr key={inv.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 font-mono text-xs text-slate-300">{inv.number}</td>
                    <td className="py-3 px-4 hidden md:table-cell">
                      <Link href={`/admin/clients/${inv.tenantId}`} className="text-slate-400 hover:text-purple-400 transition-colors text-xs">
                        {inv.tenant.name}
                      </Link>
                    </td>
                    <td className="py-3 px-4 dir-ltr text-slate-300">{inv.total.toString()} {inv.currency}</td>
                    <td className="py-3 px-4 hidden md:table-cell text-slate-500 text-xs">
                      {inv.dueDate ? new Date(inv.dueDate as string | number | Date).toLocaleDateString('ar-SA') : '—'}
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
              {page > 1 && <Link href={`/admin/invoices?page=${page - 1}&status=${sp.status || ''}`} className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-md transition-colors">السابق</Link>}
              {page < totalPages && <Link href={`/admin/invoices?page=${page + 1}&status=${sp.status || ''}`} className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-md transition-colors">التالي</Link>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
