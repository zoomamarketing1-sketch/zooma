import { requireStaffContext } from "@/modules/auth/application/staff-context"
import { getDesignerDashboard } from "@/modules/workforce/application/staff-dashboard-service"
import Link from "next/link"

export const metadata = {
  title: 'مساحة التصميم'
}

export default async function DesignWorkspacePage() {
  const { userId } = await requireStaffContext('design.workspace.read')
  const dashboard = await getDesignerDashboard(userId)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">مساحة التصميم</h2>
        <p className="text-neutral-500">إدارة مهام التصميم والمخرجات وملاحظات العملاء.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-neutral-200 bg-white shadow-sm p-6">
          <h3 className="font-semibold leading-none tracking-tight mb-4">مهام التصميم</h3>
          {dashboard.tickets.length > 0 ? (
            <ul className="space-y-2">
              {dashboard.tickets.map((ticket: any) => (
                <li key={ticket.id} className="text-sm border-b pb-2">
                  <div className="font-medium">{ticket.subject}</div>
                  <div className="text-xs text-neutral-500">{ticket.status}</div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-neutral-500">لا توجد مهام تصميم حالياً.</p>
          )}
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white shadow-sm p-6">
          <h3 className="font-semibold leading-none tracking-tight mb-4">المشاريع</h3>
          {dashboard.projects.length > 0 ? (
            <ul className="space-y-2">
              {dashboard.projects.map((project) => (
                <li key={project.id} className="text-sm border-b pb-2">
                  <div className="font-medium">{project.name}</div>
                  <div className="text-xs text-neutral-500">{project.tenant.name} - {project.status}</div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-neutral-500">لا توجد مشاريع تصميم نشطة.</p>
          )}
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white shadow-sm p-6">
          <h3 className="font-semibold leading-none tracking-tight mb-4">ملاحظات العملاء</h3>
          <p className="text-sm text-neutral-500">لا توجد ملاحظات جديدة.</p>
        </div>
      </div>
    </div>
  )
}
