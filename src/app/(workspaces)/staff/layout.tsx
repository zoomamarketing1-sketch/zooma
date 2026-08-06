import { ReactNode } from "react"
import { requireStaffContext } from "@/modules/auth/application/staff-context"
import { WorkspaceShell } from "@/components/workspace/workspace-shell"
import { WorkspaceNavManager } from "@/components/workspace/workspace-nav-manager"
import { WorkspaceUserMenu } from "@/components/workspace/workspace-user-menu"
import { WorkspaceNotificationsTrigger } from "@/components/workspace/workspace-notifications-trigger"
import { getUnreadCount } from "@/modules/notifications/application/notification-service"
import { Home, Briefcase, CheckSquare, Calendar, FolderOpen, Send, Palette, Code, LifeBuoy } from "lucide-react"

export const metadata = {
  title: {
    template: '%s | لوحة الموظفين - ZOOMA',
    default: 'لوحة الموظفين | ZOOMA',
  },
  robots: {
    index: false,
    follow: false
  }
}

export default async function StaffLayout({ children }: { children: ReactNode }) {
  const context = await requireStaffContext()
  
  const user = context.user
  const unreadCount = await getUnreadCount(context.userId)

  // Define staff navigation groups
  const allGroups = [
    {
      title: "عملي",
      items: [
        { title: "الرئيسية", href: "/staff", icon: <Home className="h-4 w-4" /> },
        { title: "المهام", href: "/staff/tasks", icon: <CheckSquare className="h-4 w-4" /> },
        { title: "المشاريع", href: "/staff/projects", icon: <Briefcase className="h-4 w-4" /> },
        { title: "التقويم", href: "/staff/calendar", icon: <Calendar className="h-4 w-4" /> },
      ]
    },
    {
      title: "التنسيق",
      items: [
        { title: "التسليمات", href: "/staff/handoffs", icon: <Send className="h-4 w-4" /> },
        { title: "الملفات", href: "/staff/files", icon: <FolderOpen className="h-4 w-4" /> },
      ]
    },
    {
      title: "الأقسام",
      items: [
        { title: "التصميم", href: "/staff/design", icon: <Palette className="h-4 w-4" />, requiredPermission: "design.workspace.read" },
        { title: "التطوير", href: "/staff/development", icon: <Code className="h-4 w-4" />, requiredPermission: "development.workspace.read" },
        { title: "الدعم الفني", href: "/staff/support", icon: <LifeBuoy className="h-4 w-4" />, requiredPermission: "support.workspace.read" },
      ]
    }
  ]

  // Server-side filter
  const groups = allGroups.map(group => ({
    ...group,
    items: group.items.filter((item: any) => !item.requiredPermission || context.permissions.includes(item.requiredPermission))
  })).filter(group => group.items.length > 0)

  return (
    <WorkspaceShell theme="staff">
      <WorkspaceNavManager 
        theme="staff"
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
