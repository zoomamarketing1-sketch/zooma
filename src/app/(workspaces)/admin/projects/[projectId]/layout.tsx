import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { getProjectDetails } from "@/modules/projects/application/project-service"
import Link from "next/link"
import { FolderKanban, LayoutDashboard, CheckSquare, Settings, ChevronRight, Layers } from "lucide-react"

export default async function ProjectDetailsLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ projectId: string }>
}) {
  const ctx = await requireAdminContext({ permission: 'admin.projects.read' })
  const { projectId } = await params
  
  const project = await getProjectDetails(ctx, projectId)
  
  const tabs = [
    { name: "Overview", href: `/admin/projects/${projectId}`, icon: LayoutDashboard },
    { name: "Deliverables", href: `/admin/projects/${projectId}/deliverables`, icon: Layers },
    { name: "Tasks", href: `/admin/projects/${projectId}/tasks`, icon: CheckSquare },
    { name: "Settings", href: `/admin/projects/${projectId}/settings`, icon: Settings },
  ]

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Breadcrumbs */}
      <div className="flex items-center text-sm font-medium text-slate-400 gap-2">
        <Link href="/admin/projects" className="hover:text-white transition-colors">المشاريع</Link>
        <ChevronRight className="w-4 h-4 rtl:rotate-180" />
        <span className="text-white">{project.name}</span>
      </div>

      {/* Header */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center shrink-0 shadow-inner">
            <FolderKanban className="w-8 h-8 text-indigo-400" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-white mb-1">{project.name}</h2>
            <div className="flex items-center gap-3 text-sm text-slate-400 font-medium">
              <span>{project.tenant.name}</span>
              <span className="w-1 h-1 bg-slate-600 rounded-full" />
              <span>Status: {project.status}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {tabs.map(tab => {
          const Icon = tab.icon
          return (
            <Link 
              key={tab.name}
              href={tab.href}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/5"
            >
              <Icon className="w-4 h-4" />
              <span>{tab.name}</span>
            </Link>
          )
        })}
      </div>

      {/* Content */}
      <div className="min-h-[400px]">
        {children}
      </div>
    </div>
  )
}
