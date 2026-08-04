import { ReactNode } from "react"
import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"
import { WorkspaceShell } from "@/components/workspace/workspace-shell"
import { WorkspaceNavManager } from "@/components/workspace/workspace-nav-manager"
import { WorkspaceUserMenu } from "@/components/workspace/workspace-user-menu"
import { WorkspaceNotificationsTrigger } from "@/components/workspace/workspace-notifications-trigger"
import { Home, PieChart, Briefcase, FileText, CheckSquare, CreditCard, LifeBuoy, Settings, LayoutDashboard, FolderKanban, BarChart, ClipboardList } from "lucide-react"

export const metadata = {
  title: {
    template: '%s | بوابة العملاء - ZOOMA',
    default: 'بوابة العملاء | ZOOMA',
  },
}

export default async function PortalLayout({ children }: { children: ReactNode }) {
  const context = await requireClientPortalContext()
  
  const user = context.user

  // Define portal navigation groups
  const allGroups = [
    {
      title: "نظرة عامة",
      items: [
        { title: "لوحة التحكم", href: "/portal", icon: <LayoutDashboard className="h-4 w-4" /> },
        { title: "المشاريع", href: "/portal/project", icon: <FolderKanban className="h-4 w-4" /> },
        { title: "التقارير", href: "/portal/reports", icon: <BarChart className="h-4 w-4" /> },
      ]
    },
    {
      title: "العمليات",
      items: [
        { title: "الاعتمادات", href: "/portal/approvals", icon: <CheckSquare className="h-4 w-4" /> },
        { title: "طلبات الخدمة", href: "/portal/service-requests", icon: <ClipboardList className="h-4 w-4" /> },
        { title: "الدعم الفني", href: "/portal/support", icon: <LifeBuoy className="h-4 w-4" /> },
      ]
    },
    {
      title: "الحساب",
      items: [
        { title: "الاشتراك والباقات", href: "/portal/subscription", icon: <CreditCard className="h-4 w-4" /> },
        { title: "الإعدادات", href: "/portal/settings", icon: <Settings className="h-4 w-4" />, requiredPermission: "CLIENT_OWNER" },
      ]
    }
  ]

  // Server-side filter
  // Since portal has 'isOwner', we can use that for CLIENT_OWNER required permissions
  const groups = allGroups.map(group => ({
    ...group,
    items: group.items.filter(item => {
      if (item.requiredPermission === "CLIENT_OWNER") return context.isOwner
      if (item.requiredPermission) return context.hasPermission(item.requiredPermission)
      return true
    })
  })).filter(group => group.items.length > 0)

  return (
    <WorkspaceShell theme="portal">
      <WorkspaceNavManager 
        theme="portal"
        groups={groups}
        headerContent={
          <>
            <div className="flex-1" />
            <div className="flex items-center gap-2">
              <WorkspaceNotificationsTrigger unreadCount={0} />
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
