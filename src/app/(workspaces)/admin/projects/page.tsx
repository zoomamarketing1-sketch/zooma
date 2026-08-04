import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { getAdminProjects } from "@/modules/admin/application/admin-services"
import Link from "next/link"
import { FolderKanban, Building2, ChevronRight } from "lucide-react"

export const metadata = { title: "إدارة المشاريع | ZOOMA Admin" }

const statusMap: Record<string, { label: string; class: string }> = {
  ACTIVE: { label: 'نشط', class: 'text-green-400 bg-green-500/10 border-green-500/20' },
  COMPLETED: { label: 'مكتمل', class: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
  ON_HOLD: { label: 'متوقف', class: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
  CANCELLED: { label: 'ملغي', class: 'text-red-400 bg-red-500/10 border-red-500/20' },
}

export default async function AdminProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; page?: string; status?: string }>
}) {
  const ctx = await requireAdminContext({ permission: 'admin.projects.read' })
  const sp = await searchParams
  const page = parseInt(sp.page || '1', 10)
  const { projects, total, totalPages } = await getAdminProjects(ctx, page, sp.search, sp.status)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">المشاريع</h2>
          <p className="text-sm text-slate-400">{total} مشروع</p>
        </div>
        <form className="flex gap-2 flex-wrap">
          <input
            type="search"
            name="search"
            defaultValue={sp.search}
            placeholder="ابحث باسم المشروع..."
            className="bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 w-56"
          />
          <select
            name="status"
            defaultValue={sp.status || ''}
            className="bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="">كل الحالات</option>
            <option value="ACTIVE">نشط</option>
            <option value="COMPLETED">مكتمل</option>
            <option value="ON_HOLD">متوقف</option>
          </select>
          <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
            تصفية
          </button>
        </form>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        {projects.length === 0 ? (
          <div className="p-12 text-center text-slate-500">لا توجد مشاريع مطابقة.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-800/40">
                <th className="text-right py-3 px-4 font-medium text-slate-400">المشروع</th>
                <th className="text-right py-3 px-4 font-medium text-slate-400 hidden md:table-cell">العميل</th>
                <th className="text-right py-3 px-4 font-medium text-slate-400 hidden lg:table-cell">المهام</th>
                <th className="text-right py-3 px-4 font-medium text-slate-400">الحالة</th>
                <th className="text-right py-3 px-4 font-medium text-slate-400 hidden md:table-cell">آخر تحديث</th>
                <th className="py-3 px-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {projects.map(project => {
                const badge = statusMap[project.status]
                const doneTasks = (project as any).tasks.filter(t => t.status === 'DONE').length
                const totalTasks = (project as any).tasks.length
                return (
                  <tr key={project.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                          <FolderKanban className="w-4 h-4 text-slate-400" />
                        </div>
                        <div className="font-medium text-slate-200 truncate max-w-[200px]">{project.name}</div>
                      </div>
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell">
                      <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                        <Building2 className="w-3.5 h-3.5 shrink-0" />
                        <Link href={`/admin/clients/${project.tenantId}`} className="hover:text-purple-400 transition-colors truncate max-w-[160px]">
                          {project.tenant.name}
                        </Link>
                      </div>
                    </td>
                    <td className="py-3 px-4 hidden lg:table-cell">
                      {totalTasks > 0 ? (
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-green-500 rounded-full"
                              style={{ width: `${Math.round((doneTasks / totalTasks) * 100)}%` }}
                            />
                          </div>
                          <span className="text-xs text-slate-500">{doneTasks}/{totalTasks}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-600">لا مهام</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {badge && (
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${badge.class}`}>
                          {badge.label}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell text-xs text-slate-500">
                      {new Date(project.updatedAt).toLocaleDateString('ar-SA')}
                    </td>
                    <td className="py-3 px-4 text-left">
                      <Link
                        href={`/admin/projects/${project.id}?tenantId=${project.tenantId}`}
                        className="p-1.5 text-slate-500 hover:text-purple-400 hover:bg-purple-500/10 rounded-md transition-colors inline-flex"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}

        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-800 flex items-center justify-between gap-4">
            <span className="text-xs text-slate-500">صفحة {page} من {totalPages}</span>
            <div className="flex gap-2">
              {page > 1 && (
                <Link href={`/admin/projects?page=${page - 1}${sp.status ? `&status=${sp.status}` : ''}`}
                  className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-md transition-colors">السابق</Link>
              )}
              {page < totalPages && (
                <Link href={`/admin/projects?page=${page + 1}${sp.status ? `&status=${sp.status}` : ''}`}
                  className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-md transition-colors">التالي</Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
