import { ReactNode } from "react"
import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { PortalSidebar } from "./_components/portal-sidebar"
import { PortalHeader } from "./_components/portal-header"

import { prisma } from "@/lib/db/prisma"

export const metadata = {
  title: {
    template: '%s | بوابة العميل - ZOOMA',
    default: 'بوابة العميل | ZOOMA',
  },
  robots: {
    index: false,
    follow: false
  }
}

export default async function PortalLayout({ children }: { children: ReactNode }) {
  const context = await requireClientPortalContext()
  
  const notifications = await prisma.auditEvent.findMany({
    where: { tenantId: context.tenant.id },
    orderBy: { createdAt: 'desc' },
    take: 5
  })

  return (
    <div className="flex h-screen bg-neutral-50 text-neutral-900" dir="rtl">
      <PortalSidebar tenant={context.tenant} membership={context.membership} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <PortalHeader user={context.user} tenant={context.tenant} notifications={notifications} />
        <main className="flex-1 overflow-auto p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
