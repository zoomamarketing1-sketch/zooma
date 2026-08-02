"use client"

import { LogOut, } from "lucide-react"
import { usePathname } from "next/navigation"

const PAGE_TITLES: Record<string, string> = {
  "/admin": "لوحة القيادة",
  "/admin/clients": "إدارة العملاء",
  "/admin/projects": "إدارة المشاريع",
  "/admin/websites": "المواقع الإلكترونية",
  "/admin/content": "إدارة المحتوى",
  "/admin/approvals": "الموافقات",
  "/admin/support": "الدعم الفني",
  "/admin/crm": "إدارة العلاقات",
  "/admin/sales-agents": "مندوبو المبيعات",
  "/admin/subscriptions": "الاشتراكات",
  "/admin/invoices": "الفواتير",
  "/admin/reports": "التقارير",
  "/admin/team": "إدارة الفريق",
  "/admin/audit": "سجل المراجعة",
  "/admin/settings": "إعدادات النظام",
}

interface AdminHeaderProps {
  user: { name?: string | null; email: string }
}

export function AdminHeader({ user: _user }: AdminHeaderProps) {
  const pathname = usePathname()

  let title = "بوابة الإدارة"
  for (const [path, label] of Object.entries(PAGE_TITLES)) {
    if (pathname === path || (path !== '/admin' && pathname.startsWith(`${path}/`))) {
      title = label
    }
  }

  return (
    <header className="bg-slate-900 border-b border-slate-800 h-14 shrink-0 flex items-center justify-between px-4 md:px-6">
      <div className="flex items-center gap-2">
        <h1 className="text-base font-semibold text-slate-100">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        {/* Logout */}
        <form action="/api/auth/logout" method="POST">
          <button
            type="submit"
            className="flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-red-400 transition-colors py-1.5 px-2 rounded-md hover:bg-slate-800"
            aria-label="تسجيل الخروج"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">خروج</span>
          </button>
        </form>
      </div>
    </header>
  )
}
