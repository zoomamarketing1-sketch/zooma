import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"
import Link from "next/link"
import { Receipt, Eye, ChevronLeft, Calendar } from "lucide-react"

const statusMap: Record<string, { label: string; class: string }> = {
  DRAFT: { label: 'مسودة', class: 'text-slate-500 bg-slate-100 border-slate-200' },
  FINALIZED: { label: 'معلقة للاعتماد', class: 'text-indigo-700 bg-indigo-50 border-indigo-200' },
  SENT: { label: 'بانتظار السداد', class: 'text-blue-700 bg-blue-50 border-blue-200' },
  PARTIALLY_PAID: { label: 'مدفوعة جزئياً', class: 'text-yellow-700 bg-yellow-50 border-yellow-200' },
  PAID: { label: 'مدفوعة بالكامل', class: 'text-green-700 bg-green-50 border-green-200' },
  OVERDUE: { label: 'متأخرة السداد', class: 'text-red-700 bg-red-50 border-red-200' },
  VOID: { label: 'ملغية', class: 'text-neutral-500 bg-neutral-100 border-neutral-200' },
  CANCELLED: { label: 'ملغية', class: 'text-neutral-500 bg-neutral-100 border-neutral-200' },
}

export default async function PortalInvoicesPage() {
  const { tenant } = await requireClientPortalContext()

  // Fetch only non-draft invoices scoped securely to this tenant
  const invoices = await prisma.invoice.findMany({
    where: { tenantId: tenant.id, NOT: { status: 'DRAFT' } },
    orderBy: { issueDate: 'desc' }
  })

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">الفواتير والمطالبات</h1>
        <p className="text-sm text-neutral-500 mt-1">
          عرض فواتير الخدمات السابقة وتنزيلها أو طباعتها ومتابعة حالة السداد.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden">
        {invoices.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="p-4 bg-neutral-50 rounded-full mb-4">
              <Receipt className="w-8 h-8 text-neutral-400" />
            </div>
            <h3 className="text-lg font-medium text-neutral-900 mb-1">لا توجد فواتير</h3>
            <p className="text-neutral-500 text-sm max-w-md">
              لم يتم إصدار أي فواتير معتمدة لحسابك بعد.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {invoices.map((invoice) => {
              const badge = statusMap[invoice.status]
              const divisor = invoice.currency === 'JOD' ? 1000 : 100
              const total = invoice.totalMinor / divisor

              return (
                <div key={invoice.id} className="p-6 hover:bg-neutral-50/50 transition-colors flex items-center justify-between group">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-neutral-50 text-neutral-500 rounded-xl border border-neutral-200">
                      <Receipt className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-neutral-900 mb-1 flex items-center gap-2">
                        رقم الفاتورة: {invoice.invoiceNumber || invoice.number}
                        {badge && (
                          <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold border ${badge.class}`}>
                            {badge.label}
                          </span>
                        )}
                      </h3>
                      <div className="text-xs text-neutral-500 flex items-center gap-3">
                        <span className="font-mono font-bold text-neutral-700">{total.toFixed(invoice.currency === 'JOD' ? 3 : 2)} {invoice.currency}</span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                          <span>{new Date(invoice.issueDate).toLocaleDateString('ar-SA')}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                  <Link
                    href={`/portal/invoices/${invoice.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-600 bg-neutral-50 hover:bg-neutral-100 transition-all px-3 py-1.5 rounded-lg border border-neutral-200"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>عرض وطباعة</span>
                    <ChevronLeft className="w-3.5 h-3.5 ml-[-4px]" />
                  </Link>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
