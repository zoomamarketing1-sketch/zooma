import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { getAdminInternalTeam } from "@/modules/admin/application/admin-services"
import { ShieldCheck } from "lucide-react"

export const metadata = { title: "إدارة الفريق | ZOOMA Admin" }

const roleLabelMap: Record<string, string> = {
  SUPER_ADMIN: 'مدير النظام الأعلى',
  OPERATIONS_MANAGER: 'مدير العمليات',
  SALES_MANAGER: 'مدير المبيعات',
  DEVELOPER_SUPPORT: 'الدعم الفني',
}

export default async function AdminTeamPage() {
  const ctx = await requireAdminContext({ permission: 'admin.team.read' })
  const members = await getAdminInternalTeam(ctx)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">الفريق الداخلي</h2>
          <p className="text-sm text-slate-400">{members.length} موظف نشط في المنصة</p>
        </div>
        {ctx.hasPermission('admin.team.manage') && (
          <div className="text-xs text-slate-500 bg-slate-800 border border-slate-700 px-3 py-2 rounded-lg">
            إضافة أعضاء: قيد التطوير
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {members.map(member => {
          const roleNames = member.roles.map(r => r.role.name)
          const isSuperAdmin = roleNames.includes('SUPER_ADMIN')
          return (
            <div key={member.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-600/20 border border-purple-600/30 flex items-center justify-center text-purple-300 font-bold text-sm shrink-0">
                  {member.user.name?.charAt(0) || member.user.email.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-200 truncate">{member.user.name || '—'}</div>
                  <div className="text-xs text-slate-500 truncate">{member.user.email}</div>
                </div>
                {isSuperAdmin && (
                  <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 ms-auto" aria-label="مدير النظام الأعلى" />
                )}
              </div>
              <div className="flex flex-wrap gap-1">
                {roleNames.map(r => (
                  <span key={r} className="text-xs px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300">
                    {roleLabelMap[r] || r}
                  </span>
                ))}
              </div>
              <div className="text-xs text-slate-600">
                منذ {new Date(member.user.createdAt).toLocaleDateString('ar-SA')}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
