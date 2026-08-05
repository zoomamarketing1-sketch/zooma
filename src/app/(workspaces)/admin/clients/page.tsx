import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { getAdminClients } from "@/modules/admin/application/admin-services"
import Link from "next/link"
import { Building2, Users, FolderKanban, ChevronRight } from "lucide-react"

export const metadata = { title: "إدارة العملاء | ZOOMA Admin" }

const statusBadge: Record<string, { label: string; class: string }> = {
  ACTIVE: { label: 'نشط', class: 'bg-green-500/10 text-green-400 border border-green-500/20' },
  SUSPENDED: { label: 'موقوف', class: 'bg-red-500/10 text-red-400 border border-red-500/20' },
  TRIAL: { label: 'تجريبي', class: 'bg-amber-500/10 text-amber-400 border border-amber-500/20' },
}

export default async function AdminClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; page?: string }>
}) {
  const ctx = await requireAdminContext({ permission: 'admin.clients.read' })
  const sp = await searchParams
  const page = parseInt(sp.page || '1', 10)
  const search = sp.search
  const { clients, total, totalPages } = await getAdminClients(ctx, page, search)

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 mb-1">العملاء</h2>
          <p className="text-sm text-slate-400">إدارة قاعدة بيانات {total} عميل مسجل.</p>
        </div>
        <form className="flex gap-3 flex-wrap">
          <input
            type="search"
            name="search"
            defaultValue={search}
            placeholder="ابحث باسم العميل..."
            className="bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 w-64 backdrop-blur-md transition-all"
          />
          <button
            type="submit"
            className="bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition-all shadow-lg shadow-indigo-500/20"
          >
            بحث
          </button>
        </form>
      </div>

      {clients.length === 0 ? (
        <div className="glass-panel rounded-2xl p-16 text-center text-slate-400 flex flex-col items-center justify-center">
          <Users className="w-12 h-12 mb-4 opacity-20" />
          <span className="text-lg">لا يوجد عملاء مطابقون للبحث.</span>
        </div>
      ) : (
        <div className="glass-panel rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  <th className="text-right py-4 px-6 font-semibold text-slate-300">اسم العميل</th>
                  <th className="text-right py-4 px-6 font-semibold text-slate-300 hidden md:table-cell">الاشتراك</th>
                  <th className="text-right py-4 px-6 font-semibold text-slate-300 hidden lg:table-cell">الأعضاء</th>
                  <th className="text-right py-4 px-6 font-semibold text-slate-300 hidden lg:table-cell">المشاريع النشطة</th>
                  <th className="text-right py-4 px-6 font-semibold text-slate-300 hidden md:table-cell">الحالة</th>
                  <th className="py-4 px-6"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {clients.map(client => {
                  const activeSub = client.subscriptions[0]
                  const subStatus = activeSub?.status
                  const badge = subStatus ? statusBadge[subStatus] : null
                  return (
                    <tr key={client.id} className="hover:bg-white/5 transition-colors group">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                            <Building2 className="w-5 h-5 text-blue-400" />
                          </div>
                          <div>
                            <div className="font-bold text-white text-base">{client.name}</div>
                            <div className="text-xs text-slate-500 font-mono mt-0.5">{client.slug}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 hidden md:table-cell">
                        <span className="text-slate-300 font-medium">{activeSub?.plan?.name || <span className="text-slate-500 italic">بدون اشتراك</span>}</span>
                      </td>
                      <td className="py-4 px-6 hidden lg:table-cell">
                        <div className="flex items-center gap-2 text-slate-400">
                          <Users className="w-4 h-4" />
                          <span className="font-mono text-sm">{client.memberships.length}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 hidden lg:table-cell">
                        <div className="flex items-center gap-2 text-slate-400">
                          <FolderKanban className="w-4 h-4" />
                          <span className="font-mono text-sm">{client.projects.length}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 hidden md:table-cell">
                        {badge ? (
                          <span className={`inline-flex text-xs font-semibold px-2.5 py-1 rounded-md border ${badge.class}`}>
                            {badge.label}
                          </span>
                        ) : (
                          <span className="text-slate-500 text-xs italic">غير محدد</span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-left">
                        <Link
                          href={`/admin/clients/${client.id}`}
                          className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/20 rounded-lg transition-colors inline-flex"
                          title="عرض التفاصيل"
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

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-white/10 flex items-center justify-between gap-4 bg-white/5">
              <span className="text-sm font-medium text-slate-400">صفحة {page} من {totalPages}</span>
              <div className="flex gap-2">
                {page > 1 && (
                  <Link
                    href={`/admin/clients?page=${page - 1}${search ? `&search=${search}` : ''}`}
                    className="text-sm font-semibold bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    السابق
                  </Link>
                )}
                {page < totalPages && (
                  <Link
                    href={`/admin/clients?page=${page + 1}${search ? `&search=${search}` : ''}`}
                    className="text-sm font-semibold bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-colors"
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
