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
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 mb-1">المشاريع</h2>
          <p className="text-sm text-slate-400">إدارة ومتابعة {total} مشروع نشط.</p>
        </div>
        <form className="flex gap-3 flex-wrap">
          <input
            type="search"
            name="search"
            defaultValue={sp.search}
            placeholder="ابحث باسم المشروع..."
            className="bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 w-64 backdrop-blur-md transition-all"
          />
          <select
            name="status"
            defaultValue={sp.status || ''}
            className="bg-white/5 border border-white/10 text-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 backdrop-blur-md"
          >
            <option className="bg-slate-900" value="">كل الحالات</option>
            <option className="bg-slate-900" value="ACTIVE">نشط</option>
            <option className="bg-slate-900" value="COMPLETED">مكتمل</option>
            <option className="bg-slate-900" value="ON_HOLD">متوقف</option>
          </select>
          <button type="submit" className="bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition-all shadow-lg shadow-indigo-500/20">
            تصفية
          </button>
        </form>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden">
        {projects.length === 0 ? (
          <div className="p-16 text-center text-slate-400 flex flex-col items-center justify-center">
            <FolderKanban className="w-12 h-12 mb-4 opacity-20" />
            <span className="text-lg">لا توجد مشاريع مطابقة.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  <th className="text-right py-4 px-6 font-semibold text-slate-300">المشروع</th>
                  <th className="text-right py-4 px-6 font-semibold text-slate-300 hidden md:table-cell">العميل</th>
                  <th className="text-right py-4 px-6 font-semibold text-slate-300 hidden lg:table-cell">المهام</th>
                  <th className="text-right py-4 px-6 font-semibold text-slate-300">الحالة</th>
                  <th className="text-right py-4 px-6 font-semibold text-slate-300 hidden md:table-cell">آخر تحديث</th>
                  <th className="py-4 px-6"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {projects.map(project => {
                  const badge = statusMap[project.status]
                  // @ts-expect-error type inference limitation for Prisma includes
                  const doneTasks = project.tickets?.filter(t => t.status === 'DONE').length || 0
                  // @ts-expect-error type inference limitation for Prisma includes
                  const totalTasks = project.tickets?.length || 0
                  return (
                    <tr key={project.id} className="hover:bg-white/5 transition-colors group">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                            <FolderKanban className="w-5 h-5 text-indigo-400" />
                          </div>
                          <div className="font-bold text-white truncate max-w-[200px]">{project.name}</div>
                        </div>
                      </td>
                      <td className="py-4 px-6 hidden md:table-cell">
                        <div className="flex items-center gap-2 text-slate-400 text-xs">
                          <Building2 className="w-4 h-4 shrink-0" />
                          <Link href={`/admin/clients/${project.tenantId}`} className="hover:text-indigo-400 transition-colors font-medium truncate max-w-[160px]">
                            {project.tenant.name}
                          </Link>
                        </div>
                      </td>
                      <td className="py-4 px-6 hidden lg:table-cell">
                        {totalTasks > 0 ? (
                          <div className="flex items-center gap-3 w-32">
                            <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-indigo-500 rounded-full"
                                style={{ width: `${Math.round((doneTasks / totalTasks) * 100)}%` }}
                              />
                            </div>
                            <span className="text-xs font-mono text-slate-400">{doneTasks}/{totalTasks}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-500 italic">لا مهام</span>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        {badge && (
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${badge.class}`}>
                            {badge.label}
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 hidden md:table-cell text-xs font-mono text-slate-500">
                        {new Date(project.updatedAt).toLocaleDateString('ar-SA')}
                      </td>
                      <td className="py-4 px-6 text-left">
                        <Link
                          href={`/admin/projects/${project.id}?tenantId=${project.tenantId}`}
                          className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/20 rounded-lg transition-colors inline-flex"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="p-4 border-t border-white/10 flex items-center justify-between gap-4 bg-white/5">
            <span className="text-sm font-medium text-slate-400">صفحة {page} من {totalPages}</span>
            <div className="flex gap-2">
              {page > 1 && (
                <Link href={`/admin/projects?page=${page - 1}${sp.status ? `&status=${sp.status}` : ''}`}
                  className="text-sm font-semibold bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-colors">السابق</Link>
              )}
              {page < totalPages && (
                <Link href={`/admin/projects?page=${page + 1}${sp.status ? `&status=${sp.status}` : ''}`}
                  className="text-sm font-semibold bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-colors">التالي</Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
