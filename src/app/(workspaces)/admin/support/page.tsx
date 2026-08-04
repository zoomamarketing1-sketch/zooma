import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { getAdminTickets } from "@/modules/admin/application/admin-services"
import Link from "next/link"
import { Building2, ChevronRight } from "lucide-react"

export const metadata = { title: "الدعم الفني | ZOOMA Admin" }

const statusMap: Record<string, { label: string; class: string }> = {
  OPEN: { label: 'مفتوح', class: 'text-green-400 bg-green-500/10 border-green-500/20' },
  IN_PROGRESS: { label: 'قيد المعالجة', class: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
  RESOLVED: { label: 'محلول', class: 'text-slate-400 bg-slate-500/10 border-slate-500/20' },
  CLOSED: { label: 'مغلق', class: 'text-slate-600 bg-slate-700/10 border-slate-700/20' },
}

const priorityMap: Record<string, { label: string; class: string }> = {
  CRITICAL: { label: 'حرج', class: 'text-red-400' },
  HIGH: { label: 'مرتفع', class: 'text-orange-400' },
  NORMAL: { label: 'عادي', class: 'text-slate-400' },
  LOW: { label: 'منخفض', class: 'text-slate-500' },
}

export default async function AdminSupportPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string; priority?: string }>
}) {
  const ctx = await requireAdminContext({ permission: 'admin.support.read' })
  const sp = await searchParams
  const page = parseInt(sp.page || '1', 10)
  const { tickets, total, totalPages } = await getAdminTickets(ctx, page, sp.status, sp.priority)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">الدعم الفني</h2>
          <p className="text-sm text-slate-400">{total} تذكرة</p>
        </div>
        <form className="flex gap-2 flex-wrap">
          <select name="status" defaultValue={sp.status || ''} className="bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
            <option value="">كل الحالات</option>
            <option value="OPEN">مفتوح</option>
            <option value="IN_PROGRESS">قيد المعالجة</option>
            <option value="RESOLVED">محلول</option>
            <option value="CLOSED">مغلق</option>
          </select>
          <select name="priority" defaultValue={sp.priority || ''} className="bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
            <option value="">كل الأولويات</option>
            <option value="CRITICAL">حرج</option>
            <option value="HIGH">مرتفع</option>
            <option value="NORMAL">عادي</option>
            <option value="LOW">منخفض</option>
          </select>
          <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">تصفية</button>
        </form>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        {tickets.length === 0 ? (
          <div className="p-12 text-center text-slate-500">لا توجد تذاكر مطابقة.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-800/40">
                <th className="text-right py-3 px-4 font-medium text-slate-400">الموضوع</th>
                <th className="text-right py-3 px-4 font-medium text-slate-400 hidden md:table-cell">العميل</th>
                <th className="text-right py-3 px-4 font-medium text-slate-400">الأولوية</th>
                <th className="text-right py-3 px-4 font-medium text-slate-400">الحالة</th>
                <th className="text-right py-3 px-4 font-medium text-slate-400 hidden lg:table-cell">آخر رسالة</th>
                <th className="py-3 px-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {tickets.map((ticket) => {
                const status = statusMap[ticket.status]
                const priority = priorityMap[ticket.priority]
                return (
                  <tr key={ticket.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-200 truncate max-w-[200px]">{ticket.subject}</div>
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell">
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Building2 className="w-3.5 h-3.5 shrink-0" />
                        <Link href={`/admin/clients/${ticket.tenantId}`} className="hover:text-purple-400 transition-colors truncate max-w-[130px]">
                          {ticket.tenant.name}
                        </Link>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {priority && <span className={`text-xs font-medium ${priority.class}`}>{priority.label}</span>}
                    </td>
                    <td className="py-3 px-4">
                      {status && (
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${status.class}`}>{status.label}</span>
                      )}
                    </td>
                    <td className="py-3 px-4 hidden lg:table-cell text-xs text-slate-500">
                      {ticket.messages[0] ? (
                        <span>{new Date(ticket.messages[0].createdAt).toLocaleDateString('ar-SA')}</span>
                      ) : '—'}
                    </td>
                    <td className="py-3 px-4 text-left">
                      <Link
                        href={`/admin/support/${ticket.id}?tenantId=${ticket.tenantId}`}
                        className="p-1.5 text-slate-500 hover:text-purple-400 hover:bg-purple-500/10 rounded-md transition-colors inline-flex"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Link>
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
              {page > 1 && <Link href={`/admin/support?page=${page - 1}&status=${sp.status || ''}`} className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-md transition-colors">السابق</Link>}
              {page < totalPages && <Link href={`/admin/support?page=${page + 1}&status=${sp.status || ''}`} className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-md transition-colors">التالي</Link>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
