import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { getClientDetails } from "@/modules/clients/application/client-service"
import { FolderKanban, Users, Receipt, LifeBuoy, CreditCard } from "lucide-react"
import Link from "next/link"

export default async function ClientOverviewPage({
  params,
}: {
  params: Promise<{ clientId: string }>
}) {
  const ctx = await requireAdminContext({ permission: 'admin.clients.read' })
  const { clientId } = await params
  
  const client = await getClientDetails(ctx, clientId)
  const profile = client.clientProfiles[0]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-panel p-5 rounded-2xl border-t border-t-white/10">
            <FolderKanban className="w-5 h-5 text-indigo-400 mb-2" />
            <div className="text-2xl font-bold text-white mb-1">{client.projects.length}</div>
            <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">مشاريع مسجلة</div>
          </div>
          <div className="glass-panel p-5 rounded-2xl border-t border-t-white/10">
            <Users className="w-5 h-5 text-emerald-400 mb-2" />
            <div className="text-2xl font-bold text-white mb-1">{client.memberships.length}</div>
            <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">أعضاء الفريق</div>
          </div>
          <div className="glass-panel p-5 rounded-2xl border-t border-t-white/10">
            <Receipt className="w-5 h-5 text-amber-400 mb-2" />
            <div className="text-2xl font-bold text-white mb-1">{client.invoices.length}</div>
            <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">فواتير</div>
          </div>
          <div className="glass-panel p-5 rounded-2xl border-t border-t-white/10">
            <LifeBuoy className="w-5 h-5 text-rose-400 mb-2" />
            <div className="text-2xl font-bold text-white mb-1">{client.tickets.length}</div>
            <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">تذاكر الدعم</div>
          </div>
        </div>

        {/* Recent Projects */}
        <div className="glass-panel rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-white/5 flex items-center justify-between">
            <h3 className="font-bold text-lg text-white flex items-center gap-2">
              <FolderKanban className="w-5 h-5 text-indigo-400" />
              أحدث المشاريع
            </h3>
            <Link href={`/admin/clients/${clientId}/projects`} className="text-sm text-indigo-400 hover:text-indigo-300 font-medium">عرض الكل</Link>
          </div>
          {client.projects.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              <p>لا توجد مشاريع مسجلة لهذا العميل.</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {client.projects.map((project: any) => (
                <Link 
                  href={`/admin/projects/${project.id}`} 
                  key={project.id}
                  className="flex items-center justify-between p-5 hover:bg-white/5 transition-colors group"
                >
                  <div>
                    <div className="font-semibold text-white group-hover:text-indigo-300 transition-colors">{project.name}</div>
                    <div className="text-sm text-slate-400 mt-1">الحالة: {project.status}</div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {/* Profile Details */}
        <div className="glass-panel rounded-2xl p-6">
          <h3 className="font-bold text-lg text-white mb-4">معلومات الشركة</h3>
          
          <dl className="space-y-4">
            <div>
              <dt className="text-xs text-slate-500 uppercase tracking-wider mb-1">الشركة</dt>
              <dd className="text-sm text-slate-300 font-medium">{profile?.companyName || "غير محدد"}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 uppercase tracking-wider mb-1">القطاع / الصناعة</dt>
              <dd className="text-sm text-slate-300 font-medium">{profile?.industry || "غير محدد"}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 uppercase tracking-wider mb-1">الرقم الضريبي (Tax ID)</dt>
              <dd className="text-sm text-slate-300 font-mono">{profile?.taxId || "غير محدد"}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 uppercase tracking-wider mb-1">تاريخ الانضمام</dt>
              <dd className="text-sm text-slate-300 font-medium">
                {new Date(client.createdAt).toLocaleDateString('ar-SA')}
              </dd>
            </div>
          </dl>
          
          <div className="mt-6 pt-6 border-t border-white/5">
            <Link href={`/admin/clients/${clientId}/settings`} className="block w-full py-2.5 bg-white/5 hover:bg-white/10 text-center rounded-xl text-sm font-semibold text-white transition-colors border border-white/10">
              تعديل الملف
            </Link>
          </div>
        </div>

        {/* Active Subscription */}
        <div className="glass-panel rounded-2xl p-6 bg-gradient-to-br from-indigo-900/40 to-slate-900/40 border border-indigo-500/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
            <CreditCard className="w-24 h-24 text-indigo-400" />
          </div>
          <h3 className="font-bold text-lg text-white mb-4 relative z-10">الاشتراك الحالي</h3>
          {client.subscriptions.length > 0 ? (
            <div className="relative z-10">
              <div className="text-2xl font-bold text-white mb-1">{client.subscriptions[0].plan?.name}</div>
              <div className="text-sm text-indigo-300 font-medium mb-4">الحالة: {client.subscriptions[0].status}</div>
              <div className="text-xs text-slate-400">
                ينتهي في: {client.subscriptions[0].currentPeriodEnd ? new Date(client.subscriptions[0].currentPeriodEnd).toLocaleDateString('ar-SA') : 'N/A'}
              </div>
            </div>
          ) : (
            <div className="text-sm text-slate-400 relative z-10">
              لا يوجد اشتراك نشط حالياً
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
