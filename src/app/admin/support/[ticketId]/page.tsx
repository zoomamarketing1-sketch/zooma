import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { getAdminTicketById } from "@/modules/admin/application/admin-services"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ChevronRight } from "lucide-react"

export const metadata = { title: "تذكرة الدعم | ZOOMA Admin" }

export default async function AdminTicketDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ ticketId: string }>
  searchParams: Promise<{ tenantId?: string }>
}) {
  const ctx = await requireAdminContext({ permission: 'admin.support.read' })
  const { ticketId } = await params
  const sp = await searchParams
  const targetTenantId = sp.tenantId || ''
  if (!targetTenantId) notFound()

  const ticket = await getAdminTicketById(ctx, ticketId, targetTenantId)
  if (!ticket) notFound()

  return (
    <div className="space-y-6 max-w-3xl">
      <nav className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/admin/support" className="hover:text-slate-300 transition-colors">الدعم الفني</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-slate-300">{ticket.subject}</span>
      </nav>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-lg font-bold text-slate-100">{ticket.subject}</h2>
            <div className="text-sm text-slate-400 mt-1">
              العميل: <Link href={`/admin/clients/${ticket.tenantId}`} className="text-purple-400 hover:underline">{(ticket as { tenant: { name: string } }).tenant.name}</Link>
            </div>
          </div>
          <div className="flex gap-2">
            <span className="text-xs px-2 py-1 bg-slate-800 border border-slate-700 rounded-full text-slate-300">{ticket.status}</span>
            <span className="text-xs px-2 py-1 bg-slate-800 border border-slate-700 rounded-full text-slate-300">{ticket.priority}</span>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800">
          <h3 className="text-sm font-semibold text-slate-200">المحادثة</h3>
        </div>
        <div className="divide-y divide-slate-800">
          {((ticket as { messages?: unknown[] }).messages || []).length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">لا توجد رسائل.</div>
          ) : (
            (ticket as { messages: { id: string, senderId: string, createdAt: string | Date, body: string }[] }).messages.map((msg) => (
              <div key={msg.id} className="p-4 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-300">{msg.senderId}</span>
                  <span className="text-xs text-slate-600">{new Date(msg.createdAt).toLocaleString('ar-SA', { dateStyle: 'short', timeStyle: 'short' })}</span>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed">{msg.body}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {ctx.hasPermission('admin.support.reply') && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-sm text-slate-500 text-center">
            ✓ مرحلة التأسيس: وظيفة الرد ستُفعَّل في المرحلة القادمة مع التحقق الكامل من الصلاحيات والتدقيق.
          </p>
        </div>
      )}
    </div>
  )
}
