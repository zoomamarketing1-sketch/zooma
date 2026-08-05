import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { PortalService } from "@/modules/portal/application/portal-service"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowRight, CheckCircle2, CircleDashed } from "lucide-react"

export default async function PortalProjectDetailsPage(props: { params: Promise<{ projectId: string }> }) {
  const params = await props.params;
  const { tenant } = await requireClientPortalContext()
  const data = await PortalService.getPortalProjectDetails(tenant.id, params.projectId)

  if (!data) {
    notFound()
  }

  const { project, deliverables } = data

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/portal/projects" className="p-2 hover:bg-neutral-100 rounded-lg transition-colors text-neutral-500">
          <ArrowRight className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">{project.name}</h1>
          <p className="text-sm text-neutral-500 mt-1">
            الحالة: <span className="font-medium text-blue-600">{project.status}</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
            <h2 className="text-lg font-semibold text-neutral-900 mb-4">التفاصيل</h2>
            <div className="prose prose-sm max-w-none text-neutral-600">
              {project.description ? (
                <p>{project.description}</p>
              ) : (
                <p className="text-neutral-400 italic">لا توجد تفاصيل إضافية للمشروع.</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-100 bg-neutral-50">
              <h2 className="text-lg font-semibold text-neutral-900">المخرجات والتسليمات</h2>
            </div>
            <div className="divide-y divide-neutral-100">
              {deliverables.length === 0 ? (
                <div className="p-8 text-center text-neutral-500 text-sm">
                  لا توجد مخرجات معتمدة للعميل حتى الآن.
                </div>
              ) : (
                deliverables.map((deliverable: any) => (
                  <div key={deliverable.id} className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {deliverable.status === 'APPROVED' ? (
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                      ) : (
                        <CircleDashed className="w-5 h-5 text-neutral-400" />
                      )}
                      <div>
                        <div className="font-medium text-neutral-900">{deliverable.title}</div>
                        <div className="text-xs text-neutral-500">{new Date(deliverable.createdAt).toLocaleDateString('ar-SA')}</div>
                      </div>
                    </div>
                    <span className="text-xs px-2 py-1 rounded-full bg-neutral-100 text-neutral-600 font-medium">
                      {deliverable.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
            <h2 className="text-sm font-semibold text-neutral-900 mb-4">معلومات أساسية</h2>
            <div className="space-y-4">
              <div>
                <div className="text-xs text-neutral-500 mb-1">تاريخ الإنشاء</div>
                <div className="text-sm font-medium text-neutral-900">
                  {new Date(project.createdAt).toLocaleDateString('ar-SA')}
                </div>
              </div>
              <div>
                <div className="text-xs text-neutral-500 mb-1">تاريخ آخر تحديث</div>
                <div className="text-sm font-medium text-neutral-900">
                  {new Date(project.updatedAt).toLocaleDateString('ar-SA')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
