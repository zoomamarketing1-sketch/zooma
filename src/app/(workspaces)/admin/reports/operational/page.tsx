import { requireAdminContext } from '@/modules/auth/application/admin-context'
import { getOperationalReport } from '@/modules/reporting/application/reporting-service'
import { ArrowRight, Briefcase, CheckSquare, LifeBuoy, FileText } from 'lucide-react'
import Link from 'next/link'

export const metadata = {
  title: 'تقارير العمليات | لوحة الإدارة',
}

export default async function OperationalReportPage() {
  const context = await requireAdminContext({ permission: 'admin.reports.read' })
  const report = await getOperationalReport(context.internalTenantId)

  // Status mapper helper
  const translateStatus = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'نشط'
      case 'COMPLETED': return 'مكتمل'
      case 'ON_HOLD': return 'معلق'
      case 'TODO': return 'قيد الانتظار'
      case 'IN_PROGRESS': return 'قيد العمل'
      case 'REVIEW': return 'قيد المراجعة'
      case 'DONE': return 'منجز'
      case 'PENDING': return 'معلق'
      case 'APPROVED': return 'معتمد'
      case 'REJECTED': return 'مرفوض'
      default: return status
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
      case 'APPROVED':
      case 'DONE':
        return 'bg-emerald-500'
      case 'IN_PROGRESS':
      case 'REVIEW':
        return 'bg-indigo-500'
      case 'ON_HOLD':
      case 'PENDING':
        return 'bg-yellow-500'
      case 'REJECTED':
        return 'bg-red-500'
      default:
        return 'bg-zinc-500'
    }
  }

  const totalProjects = report.projects.reduce((acc, curr) => acc + curr.count, 0)
  const totalTickets = report.tickets.reduce((acc, curr) => acc + curr.count, 0)
  const totalApprovals = report.approvals.reduce((acc, curr) => acc + curr.count, 0)

  return (
    <div className="space-y-8 text-right" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link href="/admin/reports" className="inline-flex items-center gap-1 text-xs text-indigo-400 font-bold hover:underline mb-2">
            <ArrowRight className="h-3 w-3" />
            العودة للوحة التقارير
          </Link>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">تقارير العمليات</h1>
          <p className="text-zinc-400 text-sm mt-1">تفاصيل حالة المشاريع، الدعم الفني، والمراجعات الجارية.</p>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Projects card */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-lg">المشاريع</h3>
              <p className="text-xs text-zinc-400">إجمالي المشاريع في المنصة: {totalProjects}</p>
            </div>
          </div>

          <div className="space-y-4">
            {report.projects.length === 0 ? (
              <div className="text-zinc-500 text-sm py-4 text-center">لا توجد مشاريع مسجلة حالياً</div>
            ) : (
              report.projects.map(proj => {
                const percent = totalProjects > 0 ? (proj.count / totalProjects) * 100 : 0
                return (
                  <div key={proj.status} className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <span className="font-bold text-zinc-300">{translateStatus(proj.status)}</span>
                      <span className="text-xs font-semibold text-zinc-400">
                        {proj.count} ({percent.toFixed(0)}%)
                      </span>
                    </div>
                    <div className="w-full bg-zinc-850 h-2.5 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${getStatusColor(proj.status)}`} style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Tickets/Tasks card */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <CheckSquare className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-lg">المهام وتذاكر الدعم</h3>
              <p className="text-xs text-zinc-400">إجمالي التذاكر الجارية: {totalTickets}</p>
            </div>
          </div>

          <div className="space-y-4">
            {report.tickets.length === 0 ? (
              <div className="text-zinc-500 text-sm py-4 text-center">لا توجد مهام مسجلة حالياً</div>
            ) : (
              report.tickets.map(ticket => {
                const percent = totalTickets > 0 ? (ticket.count / totalTickets) * 100 : 0
                return (
                  <div key={ticket.status} className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <span className="font-bold text-zinc-300">{translateStatus(ticket.status)}</span>
                      <span className="text-xs font-semibold text-zinc-400">
                        {ticket.count} ({percent.toFixed(0)}%)
                      </span>
                    </div>
                    <div className="w-full bg-zinc-850 h-2.5 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${getStatusColor(ticket.status)}`} style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Approvals card */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <LifeBuoy className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-lg">طلبات الاعتماد والمراجعة</h3>
              <p className="text-xs text-zinc-400">إجمالي طلبات المراجعة: {totalApprovals}</p>
            </div>
          </div>

          <div className="space-y-4">
            {report.approvals.length === 0 ? (
              <div className="text-zinc-500 text-sm py-4 text-center">لا توجد طلبات اعتماد حالياً</div>
            ) : (
              report.approvals.map(approval => {
                const percent = totalApprovals > 0 ? (approval.count / totalApprovals) * 100 : 0
                return (
                  <div key={approval.status} className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <span className="font-bold text-zinc-300">{translateStatus(approval.status)}</span>
                      <span className="text-xs font-semibold text-zinc-400">
                        {approval.count} ({percent.toFixed(0)}%)
                      </span>
                    </div>
                    <div className="w-full bg-zinc-850 h-2.5 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${getStatusColor(approval.status)}`} style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Other Metrics Card */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-zinc-500/10 text-zinc-400 border border-zinc-500/20">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-lg">مؤشرات إضافية</h3>
              <p className="text-xs text-zinc-400">بيانات متعلقة بإنتاجية التصاميم والتسليمات.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850 text-center">
              <span className="text-zinc-400 text-xs font-bold block mb-1">تسليمات التصميم المرفوعة</span>
              <span className="text-2xl font-extrabold text-white">{report.deliverablesCount}</span>
            </div>
            <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850 text-center">
              <span className="text-zinc-400 text-xs font-bold block mb-1">المهام عالية الأولوية</span>
              <span className="text-2xl font-extrabold text-red-400">
                {report.ticketsPriority.find(t => t.priority === 'HIGH')?.count ?? 0}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
