import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { getAdminDashboardMetrics } from "@/modules/admin/application/admin-services"
import { Building2, FolderKanban, CheckSquare, HeadphonesIcon, ScrollText, Clock } from "lucide-react"
import Link from "next/link"
import { headers } from "next/headers"

export const metadata = { title: "لوحة القيادة | ZOOMA Admin" }

export default async function AdminDashboardPage() {
  const ctx = await requireAdminContext({ permission: 'admin.dashboard.read' })
  const metrics = await getAdminDashboardMetrics(ctx)

  // Set private cache headers
  const _headersList = await headers()

  const stats = [
    {
      label: "العملاء النشطون",
      value: metrics.activeClientsCount,
      icon: Building2,
      color: "text-blue-400",
      bg: "bg-blue-500/10 border-blue-500/20",
      href: "/admin/clients",
      permission: "admin.clients.read",
    },
    {
      label: "المشاريع النشطة",
      value: metrics.activeProjectsCount,
      icon: FolderKanban,
      color: "text-green-400",
      bg: "bg-green-500/10 border-green-500/20",
      href: "/admin/projects?status=ACTIVE",
      permission: "admin.projects.read",
    },
    {
      label: "موافقات معلقة",
      value: metrics.pendingApprovalsCount,
      icon: CheckSquare,
      color: "text-amber-400",
      bg: "bg-amber-500/10 border-amber-500/20",
      href: "/admin/approvals?status=PENDING",
      permission: "admin.approvals.read",
    },
    {
      label: "تذاكر دعم مفتوحة",
      value: metrics.openTicketsCount,
      icon: HeadphonesIcon,
      color: "text-purple-400",
      bg: "bg-purple-500/10 border-purple-500/20",
      href: "/admin/support?status=OPEN",
      permission: "admin.support.read",
    },
    {
      label: "فواتير متأخرة",
      value: metrics.overdueInvoicesCount,
      icon: ScrollText,
      color: "text-red-400",
      bg: "bg-red-500/10 border-red-500/20",
      href: "/admin/invoices?status=OVERDUE",
      permission: "admin.invoices.read",
    },
  ]

  const visibleStats = stats.filter(s => ctx.hasPermission(s.permission))

  const eventTypeLabel: Record<string, string> = {
    SESSION_CREATED: 'تسجيل دخول',
    SESSION_REVOKED: 'إلغاء جلسة',
    MAGIC_LINK_REQUESTED: 'طلب رابط دخول',
    MAGIC_LINK_VERIFIED: 'تحقق من الرابط',
    FILE_UPLOADED: 'رفع ملف',
    FILE_ACCESSED: 'الوصول لملف',
    APPROVAL_DECISION: 'قرار موافقة',
    TICKET_CREATED: 'فتح تذكرة',
    SERVICE_REQUEST_CREATED: 'طلب خدمة جديد',
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-100 mb-1">مرحباً بك في بوابة الإدارة</h2>
        <p className="text-sm text-slate-400">نظرة عامة على حالة المنصة في الوقت الفعلي.</p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {visibleStats.map(stat => {
          const Icon = stat.icon
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className={`group relative flex flex-col gap-3 p-4 rounded-xl border ${stat.bg} hover:scale-[1.02] transition-transform`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${stat.bg}`}>
                <Icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              <div>
                <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
                <div className="text-xs text-slate-400 mt-0.5">{stat.label}</div>
              </div>
            </Link>
          )
        })}
      </div>

      {/* Recent Activity */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl">
        <div className="p-4 border-b border-slate-800 flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-200">آخر الأحداث</h3>
        </div>
        <div className="divide-y divide-slate-800">
          {metrics.recentAuditEvents.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500">لا توجد أحداث حديثة.</div>
          ) : (
            metrics.recentAuditEvents.map(event => (
              <div key={event.id} className="px-4 py-3 flex items-center justify-between gap-4">
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm text-slate-300 font-medium">
                    {eventTypeLabel[event.eventType] || event.eventType.replace(/_/g, ' ')}
                  </span>
                  {event.actorUser && (
                    <span className="text-xs text-slate-500">{event.actorUser.name || event.actorUser.email}</span>
                  )}
                </div>
                <span className="text-xs text-slate-600 shrink-0">
                  {new Date(event.createdAt).toLocaleString('ar-SA', { dateStyle: 'short', timeStyle: 'short' })}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
