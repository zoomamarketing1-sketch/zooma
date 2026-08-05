import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { getClientDetails } from "@/modules/clients/application/client-service"
import Link from "next/link"
import { Building2, LayoutDashboard, FolderKanban, Receipt, LifeBuoy, Settings, ChevronRight } from "lucide-react"

export default async function ClientDetailsLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ clientId: string }>
}) {
  const ctx = await requireAdminContext({ permission: 'admin.clients.read' })
  const { clientId } = await params
  
  const client = await getClientDetails(ctx, clientId)
  
  const tabs = [
    { name: "Overview", href: `/admin/clients/${clientId}`, icon: LayoutDashboard },
    { name: "Projects", href: `/admin/clients/${clientId}/projects`, icon: FolderKanban },
    { name: "Invoices", href: `/admin/clients/${clientId}/invoices`, icon: Receipt },
    { name: "Support", href: `/admin/clients/${clientId}/support`, icon: LifeBuoy },
    { name: "Settings", href: `/admin/clients/${clientId}/settings`, icon: Settings },
  ]

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Breadcrumbs */}
      <div className="flex items-center text-sm font-medium text-slate-400 gap-2">
        <Link href="/admin/clients" className="hover:text-white transition-colors">العملاء</Link>
        <ChevronRight className="w-4 h-4 rtl:rotate-180" />
        <span className="text-white">{client.name}</span>
      </div>

      {/* Header */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center shrink-0 shadow-inner">
            <Building2 className="w-8 h-8 text-blue-400" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-white mb-1">{client.name}</h2>
            <div className="flex items-center gap-3 text-sm text-slate-400 font-mono">
              <span>{client.slug}</span>
              <span className="w-1 h-1 bg-slate-600 rounded-full" />
              <span>{client.clientProfiles[0]?.industry || "No Industry"}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 flex flex-col items-center">
            <span className="text-xs text-slate-400 mb-0.5">Projects</span>
            <span className="text-lg font-bold text-white">{client.projects.length}</span>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 flex flex-col items-center">
            <span className="text-xs text-slate-400 mb-0.5">Members</span>
            <span className="text-lg font-bold text-white">{client.memberships.length}</span>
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
