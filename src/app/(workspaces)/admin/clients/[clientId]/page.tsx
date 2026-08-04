import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { getAdminClientById } from "@/modules/admin/application/admin-services"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ChevronRight, Building2, Users, FolderKanban, HeadphonesIcon, ScrollText } from "lucide-react"

export const metadata = { title: "تفاصيل العميل | ZOOMA Admin" }

const invoiceStatusMap: Record<string, { label: string; class: string }> = {
  PAID: { label: 'مدفوعة', class: 'text-green-400 bg-green-500/10 border-green-500/20' },
  PENDING: { label: 'معلقة', class: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
  OVERDUE: { label: 'متأخرة', class: 'text-red-400 bg-red-500/10 border-red-500/20' },
}

export default async function AdminClientDetailPage({
  params,
}: {
  params: Promise<{ clientId: string }>
}) {
  const ctx = await requireAdminContext({ permission: 'admin.clients.read' })
  const { clientId } = await params
  const client = await getAdminClientById(ctx, clientId)

  if (!client) notFound()

  const activeSub = client.subscriptions[0]

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-slate-500" aria-label="مسار التنقل">
        <Link href="/admin/clients" className="hover:text-slate-300 transition-colors">العملاء</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-slate-300">{client.name}</span>
      </nav>

      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
          <Building2 className="w-6 h-6 text-slate-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-100">{client.name}</h2>
          <div className="text-sm text-slate-500 font-mono">{client.slug}</div>
          {activeSub && (
            <div className="mt-1 text-sm text-slate-400">
              الاشتراك: <span className="text-purple-400 font-medium">{activeSub.plan.name}</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {/* Members */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3 border-b border-slate-800 pb-3">
            <Users className="w-4 h-4 text-slate-400" />
            <h3 className="text-sm font-semibold text-slate-200">الأعضاء</h3>
          </div>
          <div className="space-y-2">
            {client.memberships.map(m => (
              <div key={m.id} className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-slate-300">{m.user.name || m.user.email}</div>
                  <div className="text-xs text-slate-500">{m.user.email}</div>
                </div>
                <span className="text-xs text-slate-500">
                  {m.roles.map(r => r.role.name === 'CLIENT_OWNER' ? 'مدير' : 'عضو').join(', ')}
                </span>
              </div>
            ))}
            {client.memberships.length === 0 && <div className="text-xs text-slate-500">لا يوجد أعضاء.</div>}
          </div>
        </div>

        {/* Projects */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3 border-b border-slate-800 pb-3">
            <FolderKanban className="w-4 h-4 text-slate-400" />
            <h3 className="text-sm font-semibold text-slate-200">المشاريع</h3>
          </div>
          <div className="space-y-2">
            {client.projects.map(p => (
              <div key={p.id} className="flex items-center justify-between">
                <span className="text-sm text-slate-300 truncate">{p.name}</span>
                <span className="text-xs text-slate-500">{p.status}</span>
              </div>
            ))}
            {client.projects.length === 0 && <div className="text-xs text-slate-500">لا توجد مشاريع.</div>}
          </div>
        </div>

        {/* Open Tickets */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3 border-b border-slate-800 pb-3">
            <HeadphonesIcon className="w-4 h-4 text-slate-400" />
            <h3 className="text-sm font-semibold text-slate-200">تذاكر مفتوحة</h3>
          </div>
          <div className="space-y-2">
            {client.tickets.map(t => (
              <div key={t.id} className="flex items-center justify-between">
                <span className="text-sm text-slate-300 truncate">{t.subject}</span>
                <span className="text-xs text-amber-400">{t.priority}</span>
              </div>
            ))}
            {client.tickets.length === 0 && <div className="text-xs text-slate-500">لا توجد تذاكر مفتوحة.</div>}
          </div>
        </div>
      </div>

      {/* Invoices */}
      {client.invoices.length > 0 && ctx.hasPermission('admin.invoices.read') && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="flex items-center gap-2 p-4 border-b border-slate-800">
            <ScrollText className="w-4 h-4 text-slate-400" />
            <h3 className="text-sm font-semibold text-slate-200">آخر الفواتير</h3>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-800/40 border-b border-slate-800">
                <th className="text-right py-2 px-4 font-medium text-slate-400">رقم الفاتورة</th>
                <th className="text-right py-2 px-4 font-medium text-slate-400">المبلغ</th>
                <th className="text-right py-2 px-4 font-medium text-slate-400">تاريخ الاستحقاق</th>
                <th className="text-right py-2 px-4 font-medium text-slate-400">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {client.invoices.map(inv => {
                const badge = invoiceStatusMap[inv.status]
                return (
                  <tr key={inv.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-2.5 px-4 text-slate-300 font-mono text-xs">{inv.number}</td>
                    <td className="py-2.5 px-4 text-slate-300 dir-ltr">{inv.total.toString()} {inv.currency}</td>
                    <td className="py-2.5 px-4 text-slate-400 text-xs">
                      {inv.dueDate ? new Date(inv.dueDate as string | number | Date).toLocaleDateString('ar-SA') : '—'}
                    </td>
                    <td className="py-2.5 px-4">
                      {badge && (
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${badge.class}`}>
                          {badge.label}
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
