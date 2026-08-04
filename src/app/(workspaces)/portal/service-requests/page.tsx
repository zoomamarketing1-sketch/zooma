import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"
import { ServiceRequestForm } from "./_components/service-request-form"
import { MessageSquare, Calendar } from "lucide-react"

export default async function ServiceRequestsPage() {
  const { tenant } = await requireClientPortalContext()

  const requests = await prisma.serviceRequest.findMany({
    where: { tenantId: tenant.id },
    orderBy: { createdAt: 'desc' }
  })

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-neutral-900">طلبات الخدمة</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Column */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-sm sticky top-6">
            <h2 className="text-lg font-bold text-neutral-900 mb-6">تقديم طلب جديد</h2>
            <ServiceRequestForm />
          </div>
        </div>

        {/* History Column */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-lg font-bold text-neutral-900">سجل الطلبات</h2>
          
          {requests.length === 0 ? (
            <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center shadow-sm">
              <MessageSquare className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
              <div className="text-neutral-500">لا توجد طلبات خدمة سابقة.</div>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map(request => {
                const categoryLabels: Record<string, string> = {
                  'WEBSITE_CHANGE': 'تعديل على الموقع',
                  'NEW_PAGE': 'صفحة جديدة',
                  'CONTENT_UPDATE': 'تحديث محتوى',
                  'DESIGN_REQUEST': 'طلب تصميم',
                  'TECHNICAL': 'دعم فني وتعديل تقني',
                  'OTHER': 'أخرى'
                }

                return (
                  <div key={request.id} className="bg-white border border-neutral-200 rounded-xl p-6 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full">
                            {categoryLabels[request.category] || request.category}
                          </span>
                          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                            request.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                            request.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700' :
                            'bg-neutral-100 text-neutral-700'
                          }`}>
                            {request.status === 'NEW' ? 'جديد' : 
                             request.status === 'IN_PROGRESS' ? 'قيد التنفيذ' : 
                             request.status === 'COMPLETED' ? 'مكتمل' : request.status}
                          </span>
                        </div>
                        <h3 className="font-bold text-neutral-900 text-lg mt-2">{request.title}</h3>
                      </div>
                      <div className="text-xs text-neutral-500 flex items-center gap-1 shrink-0">
                        <Calendar className="w-4 h-4" />
                        {new Date(request.createdAt).toLocaleDateString('ar-SA')}
                      </div>
                    </div>
                    <div className="text-sm text-neutral-600 bg-neutral-50 p-4 rounded-lg border border-neutral-100 whitespace-pre-wrap">
                      {request.description}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
