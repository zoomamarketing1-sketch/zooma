"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard, FolderKanban, Globe, FileText, CheckSquare,
  HeadphonesIcon, BarChart2, CreditCard, Settings, Menu, X, BookUser,
  UsersRound, ClipboardList, ScrollText, TrendingUp, Building2
} from "lucide-react"

interface NavItem {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  permission: string
  group?: string
}

const NAV_ITEMS: NavItem[] = [
  { href: "/admin", label: "لوحة القيادة", icon: LayoutDashboard, permission: "admin.dashboard.read", group: "رئيسي" },
  { href: "/admin/clients", label: "العملاء", icon: Building2, permission: "admin.clients.read", group: "التشغيل" },
  { href: "/admin/projects", label: "المشاريع", icon: FolderKanban, permission: "admin.projects.read", group: "التشغيل" },
  { href: "/admin/websites", label: "المواقع الإلكترونية", icon: Globe, permission: "admin.websites.read", group: "التشغيل" },
  { href: "/admin/content", label: "المحتوى", icon: FileText, permission: "admin.content.read", group: "التشغيل" },
  { href: "/admin/approvals", label: "الموافقات", icon: CheckSquare, permission: "admin.approvals.read", group: "التشغيل" },
  { href: "/admin/support", label: "الدعم الفني", icon: HeadphonesIcon, permission: "admin.support.read", group: "التشغيل" },
  { href: "/admin/crm", label: "إدارة العلاقات", icon: BookUser, permission: "admin.crm.read", group: "المبيعات" },
  { href: "/admin/sales-agents", label: "مندوبو المبيعات", icon: TrendingUp, permission: "admin.sales_agents.read", group: "المبيعات" },
  { href: "/admin/subscriptions", label: "الاشتراكات", icon: CreditCard, permission: "admin.subscriptions.read", group: "المالية" },
  { href: "/admin/invoices", label: "الفواتير", icon: ScrollText, permission: "admin.invoices.read", group: "المالية" },
  { href: "/admin/reports", label: "التقارير", icon: BarChart2, permission: "admin.reports.read", group: "التحليلات" },
  { href: "/admin/team", label: "الفريق الداخلي", icon: UsersRound, permission: "admin.team.read", group: "الإدارة" },
  { href: "/admin/audit", label: "سجل المراجعة", icon: ClipboardList, permission: "admin.audit.read", group: "الإدارة" },
  { href: "/admin/settings", label: "إعدادات النظام", icon: Settings, permission: "admin.settings.read", group: "الإدارة" },
]

interface AdminSidebarProps {
  user: { name?: string | null; email: string }
  permissions: string[]
  roleNames: string[]
}

export function AdminSidebar({ user, permissions, roleNames }: AdminSidebarProps) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  const visibleItems = NAV_ITEMS.filter(item => permissions.includes(item.permission))
  
  const groups = Array.from(new Set(visibleItems.map(i => i.group)))

  const roleLabelMap: Record<string, string> = {
    SUPER_ADMIN: 'مدير النظام الأعلى',
    OPERATIONS_MANAGER: 'مدير العمليات',
    SALES_MANAGER: 'مدير المبيعات',
    DEVELOPER_SUPPORT: 'الدعم الفني',
  }
  const roleLabel = roleNames.map(r => roleLabelMap[r] || r).join(', ')

  return (
    <>
      {/* Mobile Toggle */}
      <button
        onClick={() => setIsOpen(true)}
        className="md:hidden fixed top-4 right-4 z-50 p-2 bg-slate-900 rounded-md shadow-sm border border-slate-700"
        aria-label="فتح القائمة"
      >
        <Menu className="w-5 h-5 text-slate-300" />
      </button>

      {/* Backdrop */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/60 z-40"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={cn(
        "fixed md:static inset-y-0 right-0 z-50 w-72 bg-slate-900 border-l border-slate-800 flex flex-col transition-transform duration-300 ease-in-out transform",
        isOpen ? "translate-x-0" : "translate-x-full md:translate-x-0"
      )}>
        {/* Logo */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <Link href="/admin" className="flex items-center" onClick={() => setIsOpen(false)}>
            <Image
              src="/brand/zooma-logo-reference.jpg"
              alt="ZOOMA Logo"
              width={110}
              height={36}
              className="object-contain brightness-0 invert"
            />
          </Link>
          <button
            onClick={() => setIsOpen(false)}
            className="md:hidden p-2 text-slate-400 hover:bg-slate-800 rounded-md"
            aria-label="إغلاق القائمة"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Role badge */}
        <div className="px-5 py-3 bg-slate-800/60 border-b border-slate-800">
          <div className="text-xs text-slate-400">بوابة الإدارة الداخلية</div>
          <div className="text-xs font-semibold text-purple-400 mt-0.5">{roleLabel || 'موظف'}</div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="قائمة الإدارة">
          {groups.map(group => {
            const items = visibleItems.filter(i => i.group === group)
            return (
              <div key={group}>
                <div className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  {group}
                </div>
                <div className="space-y-0.5">
                  {items.map(item => {
                    const isExact = item.href === '/admin'
                    const isActive = isExact ? pathname === item.href : (pathname === item.href || pathname.startsWith(`${item.href}/`))
                    const Icon = item.icon
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                          isActive
                            ? "bg-purple-600/20 text-purple-300 border border-purple-600/30"
                            : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                        )}
                      >
                        <Icon className={cn("w-4 h-4 shrink-0", isActive ? "text-purple-400" : "text-slate-500")} />
                        {item.label}
                      </Link>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </nav>

        {/* User footer */}
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-slate-800/60">
            <div className="w-8 h-8 rounded-full bg-purple-600/30 flex items-center justify-center text-purple-300 font-bold text-sm shrink-0">
              {user.name?.charAt(0) || user.email.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-slate-200 truncate">{user.name || user.email}</div>
              <div className="text-xs text-slate-500 truncate">{user.email}</div>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
