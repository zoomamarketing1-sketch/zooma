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
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 mb-1">الفواتير</h2>
          <p className="text-sm text-slate-400">إدارة {total} فاتورة مسجلة بالنظام.</p>
        </div>
        <form className="flex gap-3 flex-wrap">
          <select name="status" defaultValue={sp.status || ''} className="bg-white/5 border border-white/10 text-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 backdrop-blur-md">
            <option className="bg-slate-900" value="">كل الحالات</option>
            <option className="bg-slate-900" value="PENDING">معلقة</option>
            <option className="bg-slate-900" value="PAID">مدفوعة</option>
            <option className="bg-slate-900" value="OVERDUE">متأخرة</option>
          </select>
          <button type="submit" className="bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition-all shadow-lg shadow-indigo-500/20">تصفية</button>
        </form>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden">
        {invoices.length === 0 ? (
          <div className="p-16 text-center text-slate-400 flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <span className="text-3xl opacity-50">🧾</span>
            </div>
            <span className="text-lg">لا توجد فواتير مطابقة.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  <th className="text-right py-4 px-6 font-semibold text-slate-300">رقم الفاتورة</th>
                  <th className="text-right py-4 px-6 font-semibold text-slate-300 hidden md:table-cell">العميل</th>
                  <th className="text-right py-4 px-6 font-semibold text-slate-300">المبلغ</th>
                  <th className="text-right py-4 px-6 font-semibold text-slate-300 hidden md:table-cell">تاريخ الاستحقاق</th>
                  <th className="text-right py-4 px-6 font-semibold text-slate-300">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {invoices.map(inv => {
                  const badge = statusMap[inv.status]
                  return (
                    <tr key={inv.id} className="hover:bg-white/5 transition-colors group">
                      <td className="py-4 px-6 font-mono text-sm font-bold text-indigo-300">{inv.number}</td>
                      <td className="py-4 px-6 hidden md:table-cell">
                        <Link href={`/admin/clients/${inv.tenantId}`} className="text-slate-300 font-medium hover:text-indigo-400 transition-colors">
                          {inv.tenant.name}
                        </Link>
                      </td>
                      <td className="py-4 px-6 font-mono text-white font-bold tracking-tight">
                        {inv.total.toString()} {inv.currency}
                      </td>
                      <td className="py-4 px-6 hidden md:table-cell text-slate-500 font-mono text-xs">
                        {inv.dueDate ? new Date(inv.dueDate as string | number | Date).toLocaleDateString('ar-SA') : '—'}
                      </td>
                      <td className="py-4 px-6">
                        {badge && <span className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${badge.class}`}>{badge.label}</span>}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        
        {totalPages > 1 && (
          <div className="p-4 border-t border-white/10 flex items-center justify-between gap-4 bg-white/5">
            <span className="text-sm font-medium text-slate-400">صفحة {page} من {totalPages}</span>
            <div className="flex gap-2">
              {page > 1 && <Link href={`/admin/invoices?page=${page - 1}&status=${sp.status || ''}`} className="text-sm font-semibold bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-colors">السابق</Link>}
              {page < totalPages && <Link href={`/admin/invoices?page=${page + 1}&status=${sp.status || ''}`} className="text-sm font-semibold bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-colors">التالي</Link>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
