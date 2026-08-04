"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { LayoutDashboard, FolderKanban, Globe, FileText, CheckSquare, MessageSquare, HeadphonesIcon, PieChart, CreditCard, Settings, Menu, X } from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"

const NAV_ITEMS = [
  { href: "/portal", label: "نظرة عامة", icon: LayoutDashboard },
  { href: "/portal/project", label: "المشاريع", icon: FolderKanban },
  { href: "/portal/website", label: "الموقع الإلكتروني", icon: Globe },
  { href: "/portal/content", label: "المحتوى", icon: FileText },
  { href: "/portal/approvals", label: "الموافقات", icon: CheckSquare },
  { href: "/portal/service-requests", label: "طلبات الخدمة", icon: MessageSquare },
  { href: "/portal/support", label: "الدعم الفني", icon: HeadphonesIcon },
  { href: "/portal/reports", label: "التقارير", icon: PieChart },
  { href: "/portal/subscription", label: "الاشتراك والفواتير", icon: CreditCard },
  { href: "/portal/settings", label: "الإعدادات", icon: Settings },
]

interface PortalSidebarProps {
  tenant: { name: string };
  membership: {
    user?: { name: string | null };
    roles: { role: { name: string } }[];
  }
}

export function PortalSidebar({ tenant, membership }: PortalSidebarProps) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {/* Mobile Drawer Toggle */}
      <button 
        onClick={() => setIsOpen(true)}
        className="md:hidden fixed top-4 right-4 z-50 p-2 bg-white rounded-md shadow-sm border border-neutral-200"
        aria-label="فتح القائمة"
      >
        <Menu className="w-5 h-5 text-neutral-700" />
      </button>

      {/* Backdrop */}
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/50 z-40 transition-opacity"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed md:static inset-y-0 right-0 z-50 w-72 bg-white border-l border-neutral-200 flex flex-col transition-transform duration-300 ease-in-out transform",
        isOpen ? "translate-x-0" : "translate-x-full md:translate-x-0"
      )}>
        <div className="flex items-center justify-between p-6 border-b border-neutral-100">
          <Link href="/portal" className="flex items-center" onClick={() => setIsOpen(false)}>
            <Image 
              src="/brand/zooma-logo-reference.jpg" 
              alt="ZOOMA Logo" 
              width={120} 
              height={40} 
              className="object-contain"
            />
          </Link>
          <button 
            onClick={() => setIsOpen(false)}
            className="md:hidden p-2 text-neutral-500 hover:bg-neutral-100 rounded-md"
            aria-label="إغلاق القائمة"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 pb-2">
          <div className="text-sm font-medium text-neutral-500 mb-1">مساحة العمل</div>
          <div className="font-semibold text-neutral-900 truncate" title={tenant.name}>
            {tenant.name}
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
            const Icon = item.icon
            
            // Fix exact match for /portal vs /portal/project
            const isExactActive = item.href === '/portal' ? pathname === '/portal' : isActive

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                  isExactActive 
                    ? "bg-purple-50 text-purple-700" 
                    : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
                )}
              >
                <Icon className={cn("w-5 h-5", isExactActive ? "text-purple-600" : "text-neutral-400")} />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-neutral-100">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 font-bold text-sm shrink-0">
              {membership.user?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-neutral-900 truncate">
                {membership.user?.name || 'مستخدم'}
              </div>
              <div className="text-xs text-neutral-500 truncate">
                {membership.roles.some((r) => r.role.name === 'CLIENT_OWNER') ? 'مدير الحساب' : 'عضو'}
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
