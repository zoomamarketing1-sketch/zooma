import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { getAdminAuditEvents } from "@/modules/admin/application/admin-services"
import Link from "next/link"
import { ShieldCheck } from "lucide-react"

export const metadata = { title: "سجل المراجعة | ZOOMA Admin" }

export default async function AdminAuditPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; tenantId?: string }>
}) {
  // SUPER_ADMIN only
  const ctx = await requireAdminContext({ permission: 'admin.audit.read' })
  const sp = await searchParams
  const page = parseInt(sp.page || '1', 10)
  const { events, total, totalPages } = await getAdminAuditEvents(ctx, page, sp.tenantId)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <ShieldCheck className="w-5 h-5 text-amber-400" />
        <div>
          <h2 className="text-lg font-semibold text-slate-100">سجل المراجعة</h2>
          <p className="text-xs text-amber-400 mt-0.5">للمشرف الأعلى فقط — للقراءة فقط</p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-3 border-b border-slate-800 bg-amber-500/5">
          <p className="text-xs text-amber-400">
            يعرض هذا السجل الأحداث المأذون بها فقط. البيانات الحساسة (التوكنات، كلمات المرور، المفاتيح) مُستثناة.
          </p>
        </div>

        {events.length === 0 ? (
          <div className="p-12 text-center text-slate-500">لا توجد أحداث.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-800/40">
                  <th className="text-right py-3 px-4 font-medium text-slate-400">نوع الحدث</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-400">المستخدم</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-400 hidden md:table-cell">النوع المستهدف</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-400 hidden md:table-cell">النتيجة</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-400">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {events.map((event) => (
                  <tr key={event.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-2.5 px-4">
                      <span className="font-mono text-slate-300">{event.eventType}</span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-400">
                      {event.actorUser ? (event.actorUser.name || event.actorUser.email) : <span className="text-slate-600">—</span>}
                    </td>
                    <td className="py-2.5 px-4 hidden md:table-cell text-slate-500">
                      {event.resourceType || '—'}
                    </td>
                    <td className="py-2.5 px-4 hidden md:table-cell">
                      {event.success === true && <span className="text-green-400">نجاح</span>}
                      {event.success === false && <span className="text-red-400">فشل</span>}
                    </td>
                    <td className="py-2.5 px-4 text-slate-500 whitespace-nowrap">
                      {new Date(event.createdAt).toLocaleString('ar-SA', { dateStyle: 'short', timeStyle: 'short' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-800 flex items-center justify-between gap-4">
            <span className="text-xs text-slate-500">صفحة {page} من {totalPages} • {total} حدث</span>
            <div className="flex gap-2">
              {page > 1 && <Link href={`/admin/audit?page=${page - 1}`} className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-md transition-colors">السابق</Link>}
              {page < totalPages && <Link href={`/admin/audit?page=${page + 1}`} className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-md transition-colors">التالي</Link>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
