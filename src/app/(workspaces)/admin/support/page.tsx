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
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 mb-1">الدعم الفني</h2>
          <p className="text-sm text-slate-400">إدارة {total} تذكرة دعم فني نشطة.</p>
        </div>
        <form className="flex gap-3 flex-wrap">
          <select name="status" defaultValue={sp.status || ''} className="bg-white/5 border border-white/10 text-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 backdrop-blur-md">
            <option className="bg-slate-900" value="">كل الحالات</option>
            <option className="bg-slate-900" value="OPEN">مفتوح</option>
            <option className="bg-slate-900" value="IN_PROGRESS">قيد المعالجة</option>
            <option className="bg-slate-900" value="RESOLVED">محلول</option>
            <option className="bg-slate-900" value="CLOSED">مغلق</option>
          </select>
          <select name="priority" defaultValue={sp.priority || ''} className="bg-white/5 border border-white/10 text-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 backdrop-blur-md">
            <option className="bg-slate-900" value="">كل الأولويات</option>
            <option className="bg-slate-900" value="CRITICAL">حرج</option>
            <option className="bg-slate-900" value="HIGH">مرتفع</option>
            <option className="bg-slate-900" value="NORMAL">عادي</option>
            <option className="bg-slate-900" value="LOW">منخفض</option>
          </select>
          <button type="submit" className="bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition-all shadow-lg shadow-indigo-500/20">تصفية</button>
        </form>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden">
        {tickets.length === 0 ? (
          <div className="p-16 text-center text-slate-400 flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <span className="text-3xl opacity-50">🎧</span>
            </div>
            <span className="text-lg">لا توجد تذاكر دعم فني مطابقة لخيارات الفلترة.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  <th className="text-right py-4 px-6 font-semibold text-slate-300">الموضوع</th>
                  <th className="text-right py-4 px-6 font-semibold text-slate-300 hidden md:table-cell">العميل</th>
                  <th className="text-right py-4 px-6 font-semibold text-slate-300">الأولوية</th>
                  <th className="text-right py-4 px-6 font-semibold text-slate-300">الحالة</th>
                  <th className="text-right py-4 px-6 font-semibold text-slate-300 hidden lg:table-cell">آخر رسالة</th>
                  <th className="py-4 px-6"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {tickets.map((ticket) => {
                  const status = statusMap[ticket.status]
                  const priority = priorityMap[ticket.priority]
                  return (
                    <tr key={ticket.id} className="hover:bg-white/5 transition-colors group">
                      <td className="py-4 px-6">
                        <div className="font-bold text-white truncate max-w-[250px]">{ticket.subject}</div>
                      </td>
                      <td className="py-4 px-6 hidden md:table-cell">
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <Building2 className="w-4 h-4 shrink-0" />
                          <Link href={`/admin/clients/${ticket.tenantId}`} className="hover:text-indigo-400 transition-colors font-medium truncate max-w-[130px]">
                            {ticket.tenant.name}
                          </Link>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        {priority && <span className={`text-xs font-bold ${priority.class}`}>{priority.label}</span>}
                      </td>
                      <td className="py-4 px-6">
                        {status && (
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${status.class}`}>{status.label}</span>
                        )}
                      </td>
                      <td className="py-4 px-6 hidden lg:table-cell text-xs font-mono text-slate-500">
                        {ticket.messages[0] ? (
                          <span>{new Date(ticket.messages[0].createdAt).toLocaleDateString('ar-SA')}</span>
                        ) : '—'}
                      </td>
                      <td className="py-4 px-6 text-left">
                        <Link
                          href={`/admin/support/${ticket.id}?tenantId=${ticket.tenantId}`}
                          className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/20 rounded-lg transition-colors inline-flex"
                        >
                          <ChevronRight className="w-5 h-5" />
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
          <div className="p-4 border-t border-white/10 flex items-center justify-between gap-4 bg-white/5">
            <span className="text-sm font-medium text-slate-400">صفحة {page} من {totalPages}</span>
            <div className="flex gap-2">
              {page > 1 && <Link href={`/admin/support?page=${page - 1}&status=${sp.status || ''}`} className="text-sm font-semibold bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-colors">السابق</Link>}
              {page < totalPages && <Link href={`/admin/support?page=${page + 1}&status=${sp.status || ''}`} className="text-sm font-semibold bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-colors">التالي</Link>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
