import { ReactNode } from "react"
import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { AdminSidebar } from "./_components/admin-sidebar"
import { AdminHeader } from "./_components/admin-header"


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

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100" dir="rtl">
      <AdminSidebar
        user={{ name: null, email: '' }}
        permissions={Array.from(context.permissions)}
        roleNames={context.roleNames}
      />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <AdminHeader user={{ name: null, email: '' }} />
        <main className="flex-1 overflow-auto bg-slate-950 p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
