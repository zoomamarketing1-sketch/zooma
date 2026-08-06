import { ReactNode } from "react"
import { requireSalesContext } from "@/modules/auth/application/sales-context"
import { WorkspaceShell } from "@/components/workspace/workspace-shell"
import { WorkspaceNavManager } from "@/components/workspace/workspace-nav-manager"
import { WorkspaceUserMenu } from "@/components/workspace/workspace-user-menu"
import { WorkspaceNotificationsTrigger } from "@/components/workspace/workspace-notifications-trigger"
import { getUnreadCount } from "@/modules/notifications/application/notification-service"
import { LayoutDashboard, Users, Target, FileText, BadgeDollarSign, TrendingUp, BarChart3 } from "lucide-react"

export const metadata = {
  title: {
    template: '%s | المبيعات - ZOOMA',
    default: 'لوحة المبيعات | ZOOMA',
  },
}

export default async function SalesLayout({ children }: { children: ReactNode }) {
  const context = await requireSalesContext('sales.workspace.read')
  
  const user = context.user
  const unreadCount = await getUnreadCount(context.userId)

  // Define sales navigation groups
  const allGroups = [
    {
      title: "نظرة عامة",
      items: [
        { title: "لوحة المبيعات", href: "/sales", icon: <LayoutDashboard className="h-4 w-4" /> },
        { title: "العملاء المحتملين", href: "/sales/leads", icon: <Users className="h-4 w-4" />, requiredPermission: "sales.leads.read" },
      ]
    },
    {
      title: "المبيعات",
      items: [
        { title: "الصفقات", href: "/sales/deals", icon: <Target className="h-4 w-4" /> },
        { title: "عروض الأسعار", href: "/sales/quotes", icon: <FileText className="h-4 w-4" /> },
      ]
    },
    {
      title: "الأداء",
      items: [
        { title: "العمولات", href: "/sales/commissions", icon: <BadgeDollarSign className="h-4 w-4" /> },
        { title: "تقرير المبيعات", href: "/sales/reports", icon: <BarChart3 className="h-4 w-4" /> },
        { title: "تحليل الأداء", href: "/sales/performance", icon: <TrendingUp className="h-4 w-4" /> },
      ]
    }
  ]

  // Server-side filter
  const groups = allGroups.map(group => ({
    ...group,
    items: group.items.filter(item => !item.requiredPermission || context.permissions.includes(item.requiredPermission))
  })).filter(group => group.items.length > 0)

  return (
    <WorkspaceShell theme="sales">
      <WorkspaceNavManager 
        theme="sales"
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
