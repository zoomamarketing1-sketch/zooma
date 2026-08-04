import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { getAdminProjectById } from "@/modules/admin/application/admin-services"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ChevronRight, CheckCircle2, Circle, Clock } from "lucide-react"

export const metadata = { title: "تفاصيل المشروع | ZOOMA Admin" }

const taskStatusIcon = (status: string) => {
  if (status === 'DONE') return <CheckCircle2 className="w-4 h-4 text-green-400" />
  if (status === 'IN_PROGRESS') return <Clock className="w-4 h-4 text-amber-400" />
  return <Circle className="w-4 h-4 text-slate-500" />
}

export default async function AdminProjectDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ projectId: string }>
  searchParams: Promise<{ tenantId?: string }>
}) {
  const ctx = await requireAdminContext({ permission: 'admin.projects.read' })
  const { projectId } = await params
  const sp = await searchParams
  const targetTenantId = sp.tenantId || ''
  if (!targetTenantId) notFound()

  const project = await getAdminProjectById(ctx, projectId, targetTenantId)
  if (!project) notFound()

  const proj = project as any /* eslint-disable-line @typescript-eslint/no-explicit-any */
  const doneTasks = proj.tasks.filter((t: { status: string }) => t.status === 'DONE').length
  const totalTasks = proj.tasks.length

  return (
    <div className="space-y-6 max-w-4xl">
      <nav className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/admin/projects" className="hover:text-slate-300 transition-colors">المشاريع</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-slate-300">{proj.name}</span>
      </nav>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-xl font-bold text-slate-100">{proj.name}</h2>
            <div className="text-sm text-slate-400 mt-1">
              العميل:{' '}
              <Link href={`/admin/clients/${proj.tenantId}`} className="text-purple-400 hover:underline">
                {proj.tenant.name}
              </Link>
            </div>
          </div>
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300">
            {proj.status}
          </span>
        </div>
        {proj.description && (
          <p className="text-sm text-slate-400 mt-3">{proj.description}</p>
        )}
        {totalTasks > 0 && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-slate-500 mb-1">
              <span>تقدم المهام</span>
              <span>{doneTasks}/{totalTasks}</span>
            </div>
            <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full bg-green-500 rounded-full" style={{ width: `${Math.round((doneTasks / totalTasks) * 100)}%` }} />
            </div>
          </div>
        )}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800">
          <h3 className="text-sm font-semibold text-slate-200">المهام</h3>
        </div>
        {proj.tasks.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">لا توجد مهام.</div>
        ) : (
          <div className="divide-y divide-slate-800">
            {proj.tasks.map((task: { id: string, title: string, status: string }) => (
              <div key={task.id} className="flex items-center gap-3 px-4 py-3">
                {taskStatusIcon(task.status)}
                <span className={`text-sm flex-1 ${task.status === 'DONE' ? 'line-through text-slate-500' : 'text-slate-300'}`}>
                  {task.title}
                </span>
                <span className="text-xs text-slate-600">{task.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
