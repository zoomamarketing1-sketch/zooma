import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { getProjectDetails } from "@/modules/projects/application/project-service"
import { Layers, Users, Calendar, AlertCircle } from "lucide-react"
import Link from "next/link"

export default async function ProjectOverviewPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const ctx = await requireAdminContext({ permission: 'admin.projects.read' })
  const { projectId } = await params
  
  const project = await getProjectDetails(ctx, projectId)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="glass-panel p-5 rounded-2xl border-t border-t-white/10">
            <Layers className="w-5 h-5 text-indigo-400 mb-2" />
            <div className="text-2xl font-bold text-white mb-1">{project.deliverables.length}</div>
            <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">التسليمات</div>
          </div>
          <div className="glass-panel p-5 rounded-2xl border-t border-t-white/10">
            <Users className="w-5 h-5 text-emerald-400 mb-2" />
            <div className="text-2xl font-bold text-white mb-1">{project.members.length}</div>
            <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">فريق العمل</div>
          </div>
          <div className="glass-panel p-5 rounded-2xl border-t border-t-white/10">
            <AlertCircle className="w-5 h-5 text-rose-400 mb-2" />
            <div className="text-2xl font-bold text-white mb-1">{project.briefs.length}</div>
            <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">الطلبات / البريف</div>
          </div>
        </div>

        {/* Project Deliverables */}
        <div className="glass-panel rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-white/5 flex items-center justify-between">
            <h3 className="font-bold text-lg text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              التسليمات
            </h3>
            <Link href={`/admin/projects/${projectId}/deliverables`} className="text-sm text-indigo-400 hover:text-indigo-300 font-medium">عرض الكل</Link>
          </div>
          {project.deliverables.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              <p>لم يتم إضافة تسليمات لهذا المشروع بعد.</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {project.deliverables.slice(0, 5).map((deliverable: any) => (
                <div key={deliverable.id} className="flex items-center justify-between p-5 hover:bg-white/5 transition-colors">
                  <div>
                    <div className="font-semibold text-white">{deliverable.title}</div>
                    <div className="text-sm text-slate-400 mt-1">Status: {deliverable.status}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {/* Project Details */}
        <div className="glass-panel rounded-2xl p-6">
          <h3 className="font-bold text-lg text-white mb-4">معلومات المشروع</h3>
          
          <dl className="space-y-4">
            <div>
              <dt className="text-xs text-slate-500 uppercase tracking-wider mb-1">العميل</dt>
              <dd className="text-sm text-slate-300 font-medium">
                <Link href={`/admin/clients/${project.tenant.id}`} className="text-indigo-400 hover:underline">
                  {project.tenant.name}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 uppercase tracking-wider mb-1">الحالة</dt>
              <dd className="text-sm font-medium">
                <span className="px-2 py-1 bg-white/5 rounded-md border border-white/10 text-slate-300">
                  {project.status}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 uppercase tracking-wider mb-1">تاريخ البدء</dt>
              <dd className="text-sm text-slate-300 font-medium flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                {new Date(project.createdAt).toLocaleDateString('ar-SA')}
              </dd>
            </div>
          </dl>
          
          <div className="mt-6 pt-6 border-t border-white/5">
            <Link href={`/admin/projects/${projectId}/settings`} className="block w-full py-2.5 bg-white/5 hover:bg-white/10 text-center rounded-xl text-sm font-semibold text-white transition-colors border border-white/10">
              إعدادات المشروع
            </Link>
          </div>
        </div>

        {/* Project Team */}
        <div className="glass-panel rounded-2xl p-6">
          <h3 className="font-bold text-lg text-white mb-4">فريق العمل المخصص</h3>
          {project.members.length > 0 ? (
            <div className="space-y-3">
              {project.members.map((member: any) => (
                <div key={member.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold text-xs">
                    {member.user.name?.charAt(0) || member.user.email.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-slate-200">{member.user.name || member.user.email}</div>
                    <div className="text-xs text-slate-500">{member.user.email}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-slate-400">
              لم يتم تعيين أعضاء لهذا المشروع.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
