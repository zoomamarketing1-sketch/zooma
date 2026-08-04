import { requireStaffContext } from "@/modules/auth/application/staff-context"
import { getStaffDashboard } from "@/modules/workforce/application/staff-dashboard-service"
import Link from "next/link"

export const metadata = {
  title: 'الرئيسية'
}

export default async function StaffDashboardPage() {
  const { userId } = await requireStaffContext('staff.workspace.read')
  const dashboard = await getStaffDashboard(userId)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">نظرة عامة</h2>
        <p className="text-neutral-500">ملخص المهام والمشاريع الخاصة بك.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-neutral-200 bg-white shadow-sm p-6">
          <h3 className="font-semibold leading-none tracking-tight mb-4">المهام المسندة</h3>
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
            <p className="text-sm text-neutral-500">لا توجد مهام حالياً.</p>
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
            <p className="text-sm text-neutral-500">لا توجد مشاريع نشطة.</p>
          )}
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white shadow-sm p-6">
          <h3 className="font-semibold leading-none tracking-tight mb-4">المحادثات</h3>
          {dashboard.conversations.length > 0 ? (
            <ul className="space-y-2">
              {dashboard.conversations.map((conv) => (
                <li key={conv.id} className="text-sm border-b pb-2">
                  <div className="font-medium">{conv.subject || 'بدون عنوان'}</div>
                  <div className="text-xs text-neutral-500">{conv.status}</div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-neutral-500">لا توجد رسائل جديدة.</p>
          )}
        </div>
      </div>
    </div>
  )
}
