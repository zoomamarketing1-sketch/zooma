import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { PortalService } from "@/modules/portal/application/portal-service"
import Link from "next/link"
import { ArrowLeft, FolderKanban } from "lucide-react"

export default async function PortalProjectsPage() {
  const { tenant } = await requireClientPortalContext()
  const projects = await PortalService.getPortalProjects(tenant.id)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">المشاريع</h1>
          <p className="text-sm text-neutral-500 mt-1">
            تابع جميع مشاريعك وحالتها
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
        {projects.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="p-4 bg-neutral-100 rounded-full mb-4">
              <FolderKanban className="w-8 h-8 text-neutral-400" />
            </div>
            <h3 className="text-lg font-medium text-neutral-900 mb-1">لا توجد مشاريع</h3>
            <p className="text-neutral-500 text-sm max-w-md">
              لم يتم تعيين أي مشاريع لك حتى الآن. يمكنك متابعة تقدم مشاريعك هنا عندما يتم إنشاؤها بواسطة الإدارة.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {projects.map((project) => (
              <div key={project.id} className="p-6 hover:bg-neutral-50 transition-colors flex items-center justify-between group">
                <div>
                  <h3 className="text-lg font-semibold text-neutral-900 mb-1">
                    {project.name}
                  </h3>
                  <p className="text-sm text-neutral-500">
                    {project.description || 'لا يوجد وصف للمشروع'}
                  </p>
                  <div className="flex items-center gap-4 mt-3 text-xs text-neutral-500">
                    <span className="flex items-center gap-1">
                      الحالة: <span className="font-medium text-blue-600">{project.status}</span>
                    </span>
                    <span>
                      تاريخ الإنشاء: {new Date(project.createdAt).toLocaleDateString('ar-SA')}
                    </span>
                  </div>
                </div>
                <Link 
                  href={`/portal/projects/${project.id}`}
                  className="p-2 text-neutral-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex shrink-0"
                >
                  <span className="sr-only">عرض التفاصيل</span>
                  <ArrowLeft className="w-5 h-5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
