"use client"

import { LogOut, Bell, X } from "lucide-react"
import { usePathname } from "next/navigation"
import { useState } from "react"

const PAGE_TITLES: Record<string, string> = {
  "/portal": "نظرة عامة",
  "/portal/project": "المشاريع",
  "/portal/website": "الموقع الإلكتروني",
  "/portal/content": "المحتوى",
  "/portal/approvals": "الموافقات",
  "/portal/service-requests": "طلبات الخدمة",
  "/portal/support": "الدعم الفني",
  "/portal/reports": "التقارير",
  "/portal/subscription": "الاشتراك والفواتير",
  "/portal/settings": "الإعدادات",
}

interface PortalHeaderProps {
  user?: { name?: string | null } | null;
  tenant?: { name: string } | null;
  notifications?: { id: string; eventType: string; createdAt: string | Date }[];
}

export function PortalHeader({ user: _user, tenant: _tenant, notifications = [] }: PortalHeaderProps) {
  const pathname = usePathname()
  const [showNotifications, setShowNotifications] = useState(false)
  
  // Try to find the title, or fallback to the closest match, or default
  let title = "بوابة العميل"
  for (const [path, label] of Object.entries(PAGE_TITLES)) {
    if (pathname === path || pathname.startsWith(`${path}/`)) {
      title = label
    }
  }

  return (
    <header className="bg-white border-b border-neutral-200 h-16 shrink-0 flex items-center justify-between px-4 md:px-6 lg:px-8 relative">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-bold text-neutral-900 hidden md:block">{title}</h1>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-neutral-500 hover:text-neutral-900 transition-colors"
            aria-label="الإشعارات"
          >
            <Bell className="w-5 h-5" />
            {notifications.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute left-0 mt-2 w-80 bg-white border border-neutral-200 rounded-xl shadow-lg z-50 overflow-hidden">
              <div className="p-4 border-b border-neutral-100 flex justify-between items-center bg-neutral-50">
                <h3 className="font-bold text-neutral-900">الإشعارات</h3>
                <button onClick={() => setShowNotifications(false)} className="text-neutral-500 hover:text-neutral-900">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="max-h-96 overflow-y-auto divide-y divide-neutral-100">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-sm text-neutral-500">لا توجد إشعارات جديدة.</div>
                ) : (
                  notifications.map(n => (
                    <div key={n.id} className="p-4 hover:bg-neutral-50 transition-colors">
                      <div className="text-sm font-medium text-neutral-900">
                        {n.eventType === 'TICKET_CREATED' && 'تم فتح تذكرة جديدة'}
                        {n.eventType === 'APPROVAL_DECISION' && 'تم تسجيل قرار موافقة'}
                        {n.eventType === 'FILE_UPLOADED' && 'تم رفع ملف جديد'}
                        {n.eventType === 'SERVICE_REQUEST_CREATED' && 'تم إرسال طلب خدمة'}
                        {!['TICKET_CREATED', 'APPROVAL_DECISION', 'FILE_UPLOADED', 'SERVICE_REQUEST_CREATED'].includes(n.eventType) && n.eventType.replace(/_/g, ' ')}
                      </div>
                      <div className="text-xs text-neutral-500 mt-1">
                        {new Date(n.createdAt).toLocaleDateString('ar-SA')} - {new Date(n.createdAt).toLocaleTimeString('ar-SA')}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="h-6 w-px bg-neutral-200 hidden md:block"></div>

        <form action="/api/auth/logout" method="POST">
          <button 
            type="submit"
            className="flex items-center gap-2 text-sm font-medium text-neutral-600 hover:text-red-600 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden md:inline">تسجيل الخروج</span>
          </button>
        </form>
      </div>
    </header>
  )
}
