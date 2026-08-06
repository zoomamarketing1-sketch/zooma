import { ReactNode } from "react"
import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { WorkspaceShell } from "@/components/workspace/workspace-shell"
import { WorkspaceNavManager } from "@/components/workspace/workspace-nav-manager"
import { WorkspaceUserMenu } from "@/components/workspace/workspace-user-menu"
import { WorkspaceNotificationsTrigger } from "@/components/workspace/workspace-notifications-trigger"
import { getUnreadCount } from "@/modules/notifications/application/notification-service"
import { LayoutDashboard, Users, Briefcase, FileText, CheckSquare, Settings, ShieldAlert, LifeBuoy } from "lucide-react"

export const metadata = {
  title: {
    template: '%s | إدارة ZOOMA',
    default: 'لوحة الإدارة | ZOOMA',
  },
  robots: {
    index: false,
    follow: false,
  },
}

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const context = await requireAdminContext({ permission: 'admin.dashboard.read' })
  
  const user = context.user
  const unreadCount = user ? await getUnreadCount(user.id) : 0
  
  // Define admin navigation groups
  const allGroups = [
    {
      title: "العمليات",
      items: [
        { title: "الرئيسية", href: "/admin", icon: <LayoutDashboard className="h-4 w-4" />, requiredPermission: "admin.dashboard.read" },
        { title: "العملاء", href: "/admin/clients", icon: <Users className="h-4 w-4" />, requiredPermission: "admin.dashboard.read" },
        { title: "المشاريع", href: "/admin/projects", icon: <Briefcase className="h-4 w-4" />, requiredPermission: "admin.dashboard.read" },
      ]
    },
    {
      title: "الإنتاج",
      items: [
        { title: "المحتوى", href: "/admin/content", icon: <FileText className="h-4 w-4" />, requiredPermission: "admin.dashboard.read" },
        { title: "الاعتمادات", href: "/admin/approvals", icon: <CheckSquare className="h-4 w-4" />, requiredPermission: "admin.dashboard.read" },
      ]
    },
    {
      title: "النظام",
      items: [
        { title: "الدعم الفني", href: "/admin/support", icon: <LifeBuoy className="h-4 w-4" />, requiredPermission: "admin.dashboard.read" },
        { title: "الأمان", href: "/admin/security", icon: <ShieldAlert className="h-4 w-4" />, requiredPermission: "admin.security.read" },
        { title: "الإعدادات", href: "/admin/settings", icon: <Settings className="h-4 w-4" />, requiredPermission: "admin.dashboard.read" },
      ]
    }
  ]

  // Server-side filter
  const groups = allGroups.map(group => ({
    ...group,
    items: group.items.filter(item => !item.requiredPermission || context.hasPermission(item.requiredPermission))
  })).filter(group => group.items.length > 0)

  return (
    <WorkspaceShell theme="admin">
      <WorkspaceNavManager 
        theme="admin"
        groups={groups}
        headerContent={
          <>
            <div className="flex-1" />
            <div className="flex items-center gap-2">
              <WorkspaceNotificationsTrigger unreadCount={unreadCount} />
              {user && <WorkspaceUserMenu user={user} />}
            </div>
          </>
        }
      >
        <div className="p-4 md:p-6 lg:p-8">
          {children}
        </div>
      </WorkspaceNavManager>
    </WorkspaceShell>
  )
}
