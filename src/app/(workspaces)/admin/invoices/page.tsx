import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { prisma } from "@/lib/db/prisma"
import Link from "next/link"
import { FileText, Eye, ChevronLeft, Calendar } from "lucide-react"

export const metadata = { title: "الفواتير | ZOOMA Admin" }

const statusMap: Record<string, { label: string; class: string }> = {
  DRAFT: { label: 'مسودة', class: 'text-slate-400 bg-slate-500/10 border-slate-500/20' },
  FINALIZED: { label: 'معلقة / معتمدة', class: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' },
  SENT: { label: 'مرسلة للعميل', class: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
  PARTIALLY_PAID: { label: 'مدفوعة جزئياً', class: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' },
  PAID: { label: 'مدفوعة بالكامل', class: 'text-green-400 bg-green-500/10 border-green-500/20' },
  OVERDUE: { label: 'متأخرة', class: 'text-red-400 bg-red-500/10 border-red-500/20' },
  VOID: { label: 'ملغية / باطلة', class: 'text-slate-500 bg-slate-700/10 border-slate-700/20' },
  CANCELLED: { label: 'ملغية', class: 'text-slate-500 bg-slate-700/10 border-slate-700/20' },
}

export default async function AdminInvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string }>
}) {
  await requireAdminContext({ permission: 'admin.invoices.read' })
  const sp = await searchParams
  const page = parseInt(sp.page || '1', 10)
  const pageSize = 20
  
  const where = sp.status ? { status: sp.status } : {}

  const [invoices, total] = await Promise.all([
    prisma.invoice.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { issueDate: 'desc' },
      include: {
        tenant: true
      }
    }),
    prisma.invoice.count({ where })
  ])

  const totalPages = Math.ceil(total / pageSize)

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 mb-1">
            الفواتير والمطالبات المالية
          </h2>
          <p className="text-sm text-slate-400">إدارة المطالبات والتحصيلات، تسجيل المدفوعات والخصومات وإصدار المستندات الضريبية.</p>
        </div>
        <form className="flex gap-3 flex-wrap">
          <select name="status" defaultValue={sp.status || ''} className="bg-slate-900 border border-white/10 text-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50">
            <option value="">كل الحالات</option>
            <option value="DRAFT">مسودة (DRAFT)</option>
            <option value="FINALIZED">معتمدة (FINALIZED)</option>
            <option value="SENT">مرسلة (SENT)</option>
            <option value="PAID">مدفوعة بالكامل (PAID)</option>
            <option value="OVERDUE">متأخرة السداد (OVERDUE)</option>
          </select>
          <button type="submit" className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition-all shadow-lg hover:scale-[1.02]">تصفية</button>
        </form>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
        {invoices.length === 0 ? (
          <div className="p-16 text-center text-slate-400 flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
              <FileText className="w-8 h-8 opacity-50" />
            </div>
            <span className="text-lg font-medium text-white mb-1">لا توجد فواتير مطابقة</span>
            <p className="text-sm text-slate-500">سيتم إصدار الفواتير تلقائياً مع نهاية دورات الفوترة للاشتراكات.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/5 text-slate-300 font-semibold">
                  <th className="py-4 px-6">رقم الفاتورة</th>
                  <th className="py-4 px-6">العميل / الشركة</th>
                  <th className="py-4 px-6">المبلغ الإجمالي</th>
                  <th className="py-4 px-6">الرصيد المتبقي</th>
                  <th className="py-4 px-6">تاريخ الاستحقاق</th>
                  <th className="py-4 px-6">الحالة</th>
                  <th className="py-4 px-6 text-left">الخيارات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {invoices.map((inv) => {
                  const badge = statusMap[inv.status]
                  const divisor = inv.currency === 'JOD' ? 1000 : 100
                  const total = inv.totalMinor / divisor
                  const balance = inv.balanceMinor / divisor

                  return (
                    <tr key={inv.id} className="hover:bg-white/5 transition-colors group">
                      <td className="py-4 px-6 font-mono text-xs font-bold text-indigo-300">
                        {inv.invoiceNumber || inv.number || '—'}
                      </td>
                      <td className="py-4 px-6">
                        <Link href={`/admin/clients/${inv.tenantId}`} className="font-bold text-white hover:text-indigo-400 transition-colors">
                          {inv.tenant.name}
                        </Link>
                      </td>
                      <td className="py-4 px-6 font-mono text-sm font-bold text-white">
                        {total.toFixed(inv.currency === 'JOD' ? 3 : 2)} {inv.currency}
                      </td>
                      <td className="py-4 px-6 font-mono text-sm text-slate-300">
                        {balance.toFixed(inv.currency === 'JOD' ? 3 : 2)} {inv.currency}
                      </td>
                      <td className="py-4 px-6 font-mono text-xs text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-500" />
                          <span>{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('ar-SA') : '—'}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        {badge && (
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border ${badge.class}`}>
                            {badge.label}
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-left">
                        <Link
                          href={`/admin/invoices/${inv.id}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white transition-all px-3 py-1.5 rounded-lg group-hover:border-indigo-500/30"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>عرض الفاتورة</span>
                          <ChevronLeft className="w-3.5 h-3.5 ml-[-4px]" />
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
          <div className="p-4 border-t border-white/10 flex items-center justify-between gap-4">
            <span className="text-xs text-slate-400">صفحة {page} من {totalPages}</span>
            <div className="flex gap-2">
              {page > 1 && (
                <Link href={`/admin/invoices?page=${page - 1}`} className="text-xs bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 px-3 py-1.5 rounded-xl transition-all">
                  السابق
                </Link>
              )}
              {page < totalPages && (
                <Link href={`/admin/invoices?page=${page + 1}`} className="text-xs bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 px-3 py-1.5 rounded-xl transition-all">
                  التالي
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
