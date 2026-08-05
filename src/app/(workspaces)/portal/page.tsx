import Link from "next/link"
import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"
import { FolderKanban, CheckSquare, HeadphonesIcon, CreditCard, ArrowLeft } from "lucide-react"

export default async function PortalDashboard() {
  const { tenant } = await requireClientPortalContext()
  
  // Fetch dashboard data scoped to the current tenant
  const [
    activeProjects,
    pendingApprovals,
    openTickets,
    subscription,
    nextInvoice,
    recentAudits
  ] = await Promise.all([
    prisma.project.findMany({
      where: { tenantId: tenant.id, status: 'ACTIVE' },
      
      take: 3,
      orderBy: { updatedAt: 'desc' }
    }),
    prisma.approvalRequest.count({
      where: { tenantId: tenant.id, status: 'PENDING' }
    }),
    prisma.ticket.count({
      where: { tenantId: tenant.id, status: 'OPEN' }
    }),
    prisma.subscription.findFirst({
      where: { tenantId: tenant.id },
      include: { plan: true },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.invoice.findFirst({
      where: { tenantId: tenant.id, status: { in: ['PENDING', 'OVERDUE'] } },
      orderBy: { dueDate: 'asc' }
    }),
    prisma.auditEvent.findMany({
      where: { tenantId: tenant.id },
      orderBy: { createdAt: 'desc' },
      take: 5
    })
  ])

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Projects Summary */}
        <Link href="/portal/project" className="bg-white p-6 rounded-xl border border-neutral-200 shadow-sm hover:shadow-md transition-shadow group flex flex-col justify-between">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <FolderKanban className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-neutral-900">{activeProjects.length}</div>
              <div className="text-sm text-neutral-500 font-medium">مشاريع نشطة</div>
            </div>
          </div>
          <div className="text-sm text-blue-600 flex items-center justify-end font-medium group-hover:underline">
            عرض المشاريع <ArrowLeft className="w-4 h-4 mr-1" />
          </div>
        </Link>

        {/* Approvals Summary */}
        <Link href="/portal/approvals" className="bg-white p-6 rounded-xl border border-neutral-200 shadow-sm hover:shadow-md transition-shadow group flex flex-col justify-between">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
              <CheckSquare className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-neutral-900">{pendingApprovals}</div>
              <div className="text-sm text-neutral-500 font-medium">موافقات معلقة</div>
            </div>
          </div>
          <div className="text-sm text-amber-600 flex items-center justify-end font-medium group-hover:underline">
            مراجعة الموافقات <ArrowLeft className="w-4 h-4 mr-1" />
          </div>
        </Link>

        {/* Tickets Summary */}
        <Link href="/portal/support" className="bg-white p-6 rounded-xl border border-neutral-200 shadow-sm hover:shadow-md transition-shadow group flex flex-col justify-between">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-red-50 text-red-600 rounded-lg">
              <HeadphonesIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-neutral-900">{openTickets}</div>
              <div className="text-sm text-neutral-500 font-medium">تذاكر مفتوحة</div>
            </div>
          </div>
          <div className="text-sm text-red-600 flex items-center justify-end font-medium group-hover:underline">
            متابعة الدعم <ArrowLeft className="w-4 h-4 mr-1" />
          </div>
        </Link>

        {/* Billing Summary */}
        <Link href="/portal/subscription" className="bg-white p-6 rounded-xl border border-neutral-200 shadow-sm hover:shadow-md transition-shadow group flex flex-col justify-between">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
              <CreditCard className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold text-neutral-900 truncate">
                {subscription?.plan?.name || 'لا يوجد اشتراك'}
              </div>
              <div className="text-xs text-neutral-500 font-medium mt-1 truncate">
                {nextInvoice 
                  ? `فاتورة قادمة: ${nextInvoice.total} ${nextInvoice.currency}` 
                  : (subscription?.status === 'ACTIVE' ? 'اشتراك نشط' : 'غير متوفر')}
              </div>
            </div>
          </div>
          <div className="text-sm text-purple-600 flex items-center justify-end font-medium group-hover:underline">
            تفاصيل الاشتراك <ArrowLeft className="w-4 h-4 mr-1" />
          </div>
        </Link>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Active Projects Status */}
        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-neutral-100 bg-neutral-50 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-neutral-900">حالة المشاريع النشطة</h2>
            <Link href="/portal/project" className="text-sm text-purple-600 hover:underline">عرض الكل</Link>
          </div>
          <div className="divide-y divide-neutral-100">
            {activeProjects.length === 0 ? (
              <div className="p-8 text-center text-neutral-500 text-sm">
                لا توجد مشاريع نشطة حالياً.
              </div>
            ) : (
              activeProjects.map(project => {
                const totalTasks = ((project as any).tasks || []).length;
                const completedTasks = ((project as any).tasks || []).filter((t: any) => t.status === 'DONE').length;
                
                return (
                  <div key={project.id} className="p-6">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-medium text-neutral-900">{project.name}</h3>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                        قيد التنفيذ
                      </span>
                    </div>
                    {totalTasks > 0 ? (
                      <div className="mt-4">
                        <div className="flex justify-between text-xs text-neutral-500 mb-1">
                          <span>المهام المنجزة: {completedTasks} من {totalTasks}</span>
                        </div>
                        <div className="w-full bg-neutral-100 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full transition-all" 
                            style={{ width: `${(completedTasks / totalTasks) * 100}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="mt-2 text-sm text-neutral-500">
                        لا توجد مهام مدرجة بعد.
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-neutral-100 bg-neutral-50">
            <h2 className="text-lg font-semibold text-neutral-900">آخر النشاطات</h2>
          </div>
          <div className="divide-y divide-neutral-100">
            {recentAudits.length === 0 ? (
              <div className="p-8 text-center text-neutral-500 text-sm">
                لا توجد نشاطات مسجلة.
              </div>
            ) : (
              recentAudits.map(audit => (
                <div key={audit.id} className="p-4 flex gap-4">
                  <div className="w-2 h-2 mt-2 rounded-full bg-neutral-300 shrink-0" />
                  <div>
                    <div className="text-sm font-medium text-neutral-900">
                      {audit.eventType === 'TICKET_CREATED' && 'تم فتح تذكرة جديدة'}
                      {audit.eventType === 'APPROVAL_DECISION' && 'تم اتخاذ قرار على المحتوى'}
                      {audit.eventType === 'USER_LOGIN' && 'تسجيل دخول ناجح'}
                      {/* Fallback */}
                      {!['TICKET_CREATED', 'APPROVAL_DECISION', 'USER_LOGIN'].includes(audit.eventType) && audit.eventType.replace(/_/g, ' ')}
                    </div>
                    <div className="text-xs text-neutral-500 mt-1">
                      {new Date(audit.createdAt).toLocaleDateString('ar-SA')} - {new Date(audit.createdAt).toLocaleTimeString('ar-SA')}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  )
}
