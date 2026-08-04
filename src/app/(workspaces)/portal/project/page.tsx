import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"
import { CheckCircle2, Circle, Clock } from "lucide-react"

export default async function ProjectPage() {
  const { tenant } = await requireClientPortalContext()

  // Fetch all projects for the tenant
  const projects = await prisma.project.findMany({
    where: { tenantId: tenant.id },
    include: {
      tasks: {
        orderBy: { createdAt: 'asc' }
      }
    },
    orderBy: { createdAt: 'desc' }
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-neutral-900">المشاريع</h1>
      </div>

      {projects.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center shadow-sm">
          <div className="text-neutral-500 mb-2">لا توجد مشاريع مسجلة حالياً.</div>
          <div className="text-sm text-neutral-400">سيتم إدراج مشاريعك هنا بمجرد إنشائها من قبل فريقنا.</div>
        </div>
      ) : (
        <div className="space-y-8">
          {projects.map((project) => (
            <div key={project.id} className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-sm">
              <div className="border-b border-neutral-100 bg-neutral-50 px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-neutral-900">{project.name}</h2>
                  {project.description && (
                    <p className="text-sm text-neutral-500 mt-1">{project.description}</p>
                  )}
                </div>
                <div className="flex gap-4">
                  <div className="flex flex-col">
                    <span className="text-xs text-neutral-500 font-medium">الحالة</span>
                    <span className="text-sm font-semibold text-neutral-900">
                      {project.status === 'ACTIVE' ? 'نشط' : project.status === 'COMPLETED' ? 'مكتمل' : 'قيد الإعداد'}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs text-neutral-500 font-medium">تاريخ البدء</span>
                    <span className="text-sm font-semibold text-neutral-900">
                      {new Date(project.createdAt).toLocaleDateString('ar-SA')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-lg font-semibold text-neutral-900 mb-4">المهام والمراحل</h3>
                
                {project.tasks.length === 0 ? (
                  <p className="text-sm text-neutral-500">لا توجد مهام مدرجة بعد.</p>
                ) : (
                  <div className="relative border-r-2 border-neutral-100 pr-6 space-y-6 mr-3">
                    {project.tasks.map((task, _index) => (
                      <div key={task.id} className="relative">
                        <div className="absolute -right-[35px] bg-white rounded-full">
                          {task.status === 'DONE' ? (
                            <CheckCircle2 className="w-6 h-6 text-green-500 bg-white" />
                          ) : task.status === 'IN_PROGRESS' ? (
                            <Clock className="w-6 h-6 text-blue-500 bg-white" />
                          ) : (
                            <Circle className="w-6 h-6 text-neutral-300 bg-white" />
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-neutral-900">{task.title}</div>
                          {task.description && (
                            <div className="text-sm text-neutral-500 mt-1">{task.description}</div>
                          )}
                          <div className="text-xs font-semibold mt-1">
                            {task.status === 'DONE' ? (
                              <span className="text-green-600">منجزة</span>
                            ) : task.status === 'IN_PROGRESS' ? (
                              <span className="text-blue-600">قيد التنفيذ</span>
                            ) : (
                              <span className="text-neutral-500">في الانتظار</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
