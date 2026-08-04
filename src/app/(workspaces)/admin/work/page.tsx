import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { getAdminPortfolioProjects } from "./_actions"
import Link from "next/link"
import { FolderKanban, ChevronRight, Plus } from "lucide-react"

export const metadata = { title: "إدارة الأعمال | ZOOMA Admin" }

export default async function AdminWorkPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; page?: string }>
}) {
  await requireAdminContext({ permission: 'portfolio.read' })
  const sp = await searchParams
  const page = parseInt(sp.page || '1', 10)
  const search = sp.search || ''
  
  const { projects, total, totalPages } = await getAdminPortfolioProjects(page, search)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">الأعمال والمشاريع</h2>
          <p className="text-sm text-slate-400">{total} مشروع مسجل</p>
        </div>
        <div className="flex gap-3">
          <form className="flex gap-2">
            <input
              type="search"
              name="search"
              defaultValue={search}
              placeholder="ابحث عن مشروع..."
              className="bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 w-64"
            />
            <button
              type="submit"
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium px-4 py-2 rounded-lg transition-colors border border-slate-700"
            >
              بحث
            </button>
          </form>
          <Link
            href="/admin/work/new"
            className="bg-purple-600 hover:bg-purple-700 text-white flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            مشروع جديد
          </Link>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-500">
          لا يوجد مشاريع مطابقة.
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-800/40">
                <th className="text-right py-3 px-4 font-medium text-slate-400">المشروع</th>
                <th className="text-right py-3 px-4 font-medium text-slate-400 hidden md:table-cell">التصنيف</th>
                <th className="text-right py-3 px-4 font-medium text-slate-400 hidden md:table-cell">الحالة</th>
                <th className="py-3 px-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {projects.map(project => {
                return (
                  <tr key={project.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                          {project.coverImage ? (
                            <img src={`/api/files/${project.coverImage.storageKey}`} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <FolderKanban className="w-5 h-5 text-slate-400" />
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-slate-200">{project.titleAr}</div>
                          <div className="text-xs text-slate-500">{project.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell">
                      <span className="text-slate-300">{project.category}</span>
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell">
                      {project.published ? (
                        <span className="inline-flex text-xs font-medium px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">منشور</span>
                      ) : (
                        <span className="inline-flex text-xs font-medium px-2 py-0.5 rounded-full bg-slate-500/10 text-slate-400 border border-slate-500/20">مسودة</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-left">
                      <Link
                        href={`/admin/work/${project.id}`}
                        className="p-1.5 text-slate-500 hover:text-purple-400 hover:bg-purple-500/10 rounded-md transition-colors inline-flex"
                        title="تعديل المشروع"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {totalPages > 1 && (
            <div className="p-4 border-t border-slate-800 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-500">صفحة {page} من {totalPages}</span>
              <div className="flex gap-2">
                {page > 1 && (
                  <Link
                    href={`/admin/work?page=${page - 1}${search ? `&search=${search}` : ''}`}
                    className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-md transition-colors"
                  >
                    السابق
                  </Link>
                )}
                {page < totalPages && (
                  <Link
                    href={`/admin/work?page=${page + 1}${search ? `&search=${search}` : ''}`}
                    className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-md transition-colors"
                  >
                    التالي
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
