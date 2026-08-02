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
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">العملاء</h2>
          <p className="text-sm text-slate-400">{total} عميل مسجل</p>
        </div>
        <form className="flex gap-2">
          <input
            type="search"
            name="search"
            defaultValue={search}
            placeholder="ابحث باسم العميل..."
            className="bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 w-64"
          />
          <button
            type="submit"
            className="bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            بحث
          </button>
        </form>
      </div>

      {clients.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-500">
          لا يوجد عملاء مطابقون.
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-800/40">
                <th className="text-right py-3 px-4 font-medium text-slate-400">اسم العميل</th>
                <th className="text-right py-3 px-4 font-medium text-slate-400 hidden md:table-cell">الاشتراك</th>
                <th className="text-right py-3 px-4 font-medium text-slate-400 hidden lg:table-cell">الأعضاء</th>
                <th className="text-right py-3 px-4 font-medium text-slate-400 hidden lg:table-cell">المشاريع النشطة</th>
                <th className="text-right py-3 px-4 font-medium text-slate-400 hidden md:table-cell">الحالة</th>
                <th className="py-3 px-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {clients.map(client => {
                const activeSub = client.subscriptions[0]
                const subStatus = activeSub?.status
                const badge = subStatus ? statusBadge[subStatus] : null
                return (
                  <tr key={client.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                          <Building2 className="w-4 h-4 text-slate-400" />
                        </div>
                        <div>
                          <div className="font-medium text-slate-200">{client.name}</div>
                          <div className="text-xs text-slate-500 font-mono">{client.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell">
                      <span className="text-slate-300">{activeSub?.plan.name || <span className="text-slate-500">—</span>}</span>
                    </td>
                    <td className="py-3 px-4 hidden lg:table-cell">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Users className="w-3.5 h-3.5" />
                        {client.memberships.length}
                      </div>
                    </td>
                    <td className="py-3 px-4 hidden lg:table-cell">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <FolderKanban className="w-3.5 h-3.5" />
                        {client.projects.length}
                      </div>
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell">
                      {badge ? (
                        <span className={`inline-flex text-xs font-medium px-2 py-0.5 rounded-full ${badge.class}`}>
                          {badge.label}
                        </span>
                      ) : (
                        <span className="text-slate-500 text-xs">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-left">
                      <Link
                        href={`/admin/clients/${client.id}`}
                        className="p-1.5 text-slate-500 hover:text-purple-400 hover:bg-purple-500/10 rounded-md transition-colors inline-flex"
                        title="عرض التفاصيل"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-slate-800 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-500">صفحة {page} من {totalPages}</span>
              <div className="flex gap-2">
                {page > 1 && (
                  <Link
                    href={`/admin/clients?page=${page - 1}${search ? `&search=${search}` : ''}`}
                    className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-md transition-colors"
                  >
                    السابق
                  </Link>
                )}
                {page < totalPages && (
                  <Link
                    href={`/admin/clients?page=${page + 1}${search ? `&search=${search}` : ''}`}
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
