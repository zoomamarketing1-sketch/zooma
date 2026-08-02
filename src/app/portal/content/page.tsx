import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"
import { FileText, Calendar, CheckSquare } from "lucide-react"
import Link from "next/link"

export default async function ContentPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const { tenant } = await requireClientPortalContext()
  const resolvedParams = await searchParams
  const statusFilter = resolvedParams.status

  const whereClause: { tenantId: string; status?: string } = { tenantId: tenant.id }
  if (statusFilter && statusFilter !== 'ALL') {
    whereClause.status = statusFilter
  }

  const contentItems = await prisma.contentItem.findMany({
    where: whereClause,
    include: {
      revisions: {
        orderBy: { createdAt: 'desc' },
        take: 1
      },
      requests: {
        where: { status: 'PENDING' },
        take: 1
      }
    },
    orderBy: { createdAt: 'desc' }
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <h1 className="text-2xl font-bold text-neutral-900">إدارة المحتوى</h1>
        
        <div className="flex items-center gap-2">
          <Link href="/portal/content?status=ALL" className={`px-4 py-2 text-sm rounded-md transition-colors ${!statusFilter || statusFilter === 'ALL' ? 'bg-purple-100 text-purple-700 font-medium' : 'bg-white text-neutral-600 hover:bg-neutral-50 border border-neutral-200'}`}>
            الكل
          </Link>
          <Link href="/portal/content?status=REVIEW" className={`px-4 py-2 text-sm rounded-md transition-colors ${statusFilter === 'REVIEW' ? 'bg-purple-100 text-purple-700 font-medium' : 'bg-white text-neutral-600 hover:bg-neutral-50 border border-neutral-200'}`}>
            قيد المراجعة
          </Link>
          <Link href="/portal/content?status=APPROVED" className={`px-4 py-2 text-sm rounded-md transition-colors ${statusFilter === 'APPROVED' ? 'bg-purple-100 text-purple-700 font-medium' : 'bg-white text-neutral-600 hover:bg-neutral-50 border border-neutral-200'}`}>
            معتمد
          </Link>
        </div>
      </div>

      {contentItems.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center shadow-sm">
          <FileText className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
          <div className="text-neutral-500 mb-2 font-medium">لا يوجد محتوى متاح حالياً.</div>
          <div className="text-sm text-neutral-400">سيظهر المحتوى المكتوب والتصاميم هنا للمراجعة.</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {contentItems.map(item => {
            const hasPendingRequest = item.requests.length > 0;
            
            return (
              <div key={item.id} className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-sm flex flex-col">
                <div className="p-5 border-b border-neutral-100 bg-neutral-50">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-neutral-900 line-clamp-2" title={item.title}>
                      {item.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      item.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                      item.status === 'REVIEW' ? 'bg-amber-100 text-amber-700' :
                      'bg-neutral-100 text-neutral-700'
                    }`}>
                      {item.status === 'APPROVED' ? 'معتمد' : 
                       item.status === 'REVIEW' ? 'قيد المراجعة' : 
                       item.status === 'IDEA' ? 'فكرة' : item.status}
                    </span>
                    <span className="text-xs text-neutral-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(item.createdAt).toLocaleDateString('ar-SA')}
                    </span>
                  </div>
                </div>
                
                <div className="p-5 flex-1 flex flex-col">
                  {item.revisions.length > 0 ? (
                    <div className="text-sm text-neutral-600 line-clamp-4 bg-neutral-50 p-3 rounded-md mb-4 border border-neutral-100">
                      {item.revisions[0].body}
                    </div>
                  ) : (
                    <div className="text-sm text-neutral-400 italic mb-4">
                      لم يتم إدراج النص بعد.
                    </div>
                  )}

                  <div className="mt-auto">
                    {hasPendingRequest ? (
                      <Link 
                        href={`/portal/approvals`}
                        className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-md transition-colors text-sm font-medium"
                      >
                        <CheckSquare className="w-4 h-4" />
                        مطلوب المراجعة
                      </Link>
                    ) : (
                      <button className="w-full flex items-center justify-center gap-2 bg-neutral-100 text-neutral-700 py-2 rounded-md text-sm font-medium opacity-70 cursor-not-allowed">
                        لا توجد إجراءات مطلوبة
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
