import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { getAdminDashboardMetrics } from "@/modules/admin/application/admin-services"
import { Building2, FolderKanban, CheckSquare, HeadphonesIcon, ScrollText } from "lucide-react"
import { headers } from "next/headers"
import { AdminDashboardView } from "./_components/admin-dashboard-view"

export const metadata = { title: "لوحة القيادة | ZOOMA Admin" }

export default async function AdminDashboardPage() {
  const ctx = await requireAdminContext({ permission: 'admin.dashboard.read' })
  const metrics = await getAdminDashboardMetrics(ctx)

  // Set private cache headers
  const _headersList = await headers()

  const stats = [
    {
      label: "العملاء النشطون",
      value: metrics.activeClientsCount,
      icon: "Building2",
      color: "text-blue-400",
      bg: "bg-blue-500/10 border-blue-500/20",
      href: "/admin/clients",
      permission: "admin.clients.read",
    },
    {
      label: "المشاريع النشطة",
      value: metrics.activeProjectsCount,
      icon: "FolderKanban",
      color: "text-emerald-400",
      bg: "bg-emerald-500/10 border-emerald-500/20",
      href: "/admin/projects?status=ACTIVE",
      permission: "admin.projects.read",
    },
    {
      label: "موافقات معلقة",
      value: metrics.pendingApprovalsCount,
      icon: "CheckSquare",
      color: "text-amber-400",
      bg: "bg-amber-500/10 border-amber-500/20",
      href: "/admin/approvals?status=PENDING",
      permission: "admin.approvals.read",
    },
    {
      label: "تذاكر دعم مفتوحة",
      value: metrics.openTicketsCount,
      icon: "HeadphonesIcon",
      color: "text-purple-400",
      bg: "bg-purple-500/10 border-purple-500/20",
      href: "/admin/support?status=OPEN",
      permission: "admin.support.read",
    },
    {
      label: "فواتير متأخرة",
      value: metrics.overdueInvoicesCount,
      icon: "ScrollText",
      color: "text-rose-400",
      bg: "bg-rose-500/10 border-rose-500/20",
      href: "/admin/invoices?status=OVERDUE",
      permission: "admin.invoices.read",
    },
  ]

  const visibleStats = stats.filter(s => ctx.hasPermission(s.permission))

  return (
    <AdminDashboardView 
      metrics={metrics} 
      visibleStats={visibleStats} 
      recentEvents={metrics.recentAuditEvents} 
    />
  )
}
