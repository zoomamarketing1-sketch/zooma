import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"
import { CheckSquare, Clock, FileText, CheckCircle2, XCircle } from "lucide-react"
import { submitApprovalDecision } from "./_actions"

export default async function ApprovalsPage() {
  const { tenant } = await requireClientPortalContext()

  // Fetch pending and past approvals
  const approvalRequests = await prisma.approvalRequest.findMany({
    where: { tenantId: tenant.id },
    include: {
      contentItem: {
        include: {
          revisions: {
            orderBy: { createdAt: 'desc' },
            take: 1
          }
        }
      },
      decisions: {
        orderBy: { createdAt: 'desc' },
        include: {
          request: true
        } // Actually we don't strictly need this unless displaying decider info
      }
    },
    orderBy: { createdAt: 'desc' }
  })

  const pendingRequests = approvalRequests.filter(r => r.status === 'PENDING')
  const pastRequests = approvalRequests.filter(r => r.status !== 'PENDING')

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-neutral-900">الموافقات</h1>
      </div>

      <section>
        <h2 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-amber-500" />
          بانتظار الموافقة ({pendingRequests.length})
        </h2>

        {pendingRequests.length === 0 ? (
          <div className="bg-white border border-neutral-200 rounded-xl p-8 text-center shadow-sm">
            <CheckSquare className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
            <div className="text-neutral-500">لا توجد طلبات موافقة معلقة حالياً.</div>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingRequests.map(request => {
              const content = request.contentItem?.revisions[0]?.body || 'لا يوجد نص.'
              
              return (
                <div key={request.id} className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden flex flex-col md:flex-row">
                  <div className="flex-1 p-6">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="p-2 bg-purple-50 text-purple-600 rounded-md shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-neutral-900">
                          {request.contentItem?.title || 'محتوى غير معروف'}
                        </h3>
                        <p className="text-xs text-neutral-500 mt-1">
                          تاريخ الطلب: {new Date(request.createdAt).toLocaleDateString('ar-SA')}
                        </p>
                      </div>
                    </div>
                    
                    <div className="bg-neutral-50 p-4 rounded-lg border border-neutral-100 text-sm text-neutral-700 mt-4 line-clamp-3">
                      {content}
                    </div>
                  </div>
                  
                  <div className="bg-neutral-50 border-t md:border-t-0 md:border-r border-neutral-100 p-6 flex flex-col justify-center gap-3 w-full md:w-64 shrink-0">
                    <form action={async (fd) => { "use server"; await submitApprovalDecision(fd); }}>
                      <input type="hidden" name="requestId" value={request.id} />
                      <input type="hidden" name="decision" value="APPROVED" />
                      <button 
                        type="submit"
                        className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-md font-medium transition-colors"
                      >
                        <CheckCircle2 className="w-5 h-5" />
                        اعتماد المحتوى
                      </button>
                    </form>
                    
                    <form action={async (fd) => { "use server"; await submitApprovalDecision(fd); }} className="flex flex-col gap-2 mt-2">
                      <input type="hidden" name="requestId" value={request.id} />
                      <input type="hidden" name="decision" value="REJECTED" />
                      <textarea 
                        name="comments"
                        placeholder="ملاحظات التعديل (مطلوب)"
                        required
                        className="w-full text-sm border border-neutral-200 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none h-16"
                      ></textarea>
                      <button 
                        type="submit"
                        className="w-full flex items-center justify-center gap-2 bg-white border border-red-200 text-red-600 hover:bg-red-50 py-2 rounded-md font-medium transition-colors"
                      >
                        <XCircle className="w-5 h-5" />
                        طلب تعديل
                      </button>
                    </form>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold text-neutral-900 mb-4 mt-8 flex items-center gap-2">
          <CheckSquare className="w-5 h-5 text-green-500" />
          الموافقات السابقة
        </h2>

        {pastRequests.length === 0 ? (
          <div className="text-neutral-500 text-sm">لا توجد سجلات لقرارات سابقة.</div>
        ) : (
          <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-sm">
            <div className="divide-y divide-neutral-100">
              {pastRequests.map(request => {
                const decision = request.decisions[0]; // Latest decision
                return (
                  <div key={request.id} className="p-4 sm:px-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h3 className="font-medium text-neutral-900">
                        {request.contentItem?.title || 'محتوى غير معروف'}
                      </h3>
                      {decision?.comments && (
                        <p className="text-sm text-neutral-500 mt-1">ملاحظة: {decision.comments}</p>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-xs text-neutral-500">
                        {new Date(request.updatedAt).toLocaleDateString('ar-SA')}
                      </div>
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                        request.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                        request.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                        'bg-neutral-100 text-neutral-700'
                      }`}>
                        {request.status === 'COMPLETED' ? 'تم الاعتماد' : 
                         request.status === 'REJECTED' ? 'طُلب تعديل' : request.status}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </section>

    </div>
  )
}
