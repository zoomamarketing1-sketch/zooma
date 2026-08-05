import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowRight, Printer, Receipt, Calendar, CreditCard } from "lucide-react"

export default async function PortalInvoiceDetailPage({
  params,
}: {
  params: Promise<{ invoiceId: string }>
}) {
  const { tenant } = await requireClientPortalContext()
  const { invoiceId } = await params

  // Enforce strict tenant isolation: findFirst with tenantId check
  const inv = await prisma.invoice.findFirst({
    where: { id: invoiceId, tenantId: tenant.id },
    include: {
      lines: true,
      payments: true
    }
  })

  if (!inv) notFound()

  // Prevent clients from viewing draft invoices
  if (inv.status === 'DRAFT') notFound()

  const divisor = inv.currency === 'JOD' ? 1000 : 100

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Link
            href="/portal/invoices"
            className="p-2 bg-neutral-50 hover:bg-neutral-100 rounded-xl border border-neutral-200 text-neutral-600 transition-all"
          >
            <ArrowRight className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-neutral-900">تفاصيل الفاتورة</h1>
            <p className="text-xs text-neutral-500 mt-0.5">رقم: {inv.invoiceNumber || inv.number}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {}} // Printable view triggers native window print
            className="flex items-center gap-2 bg-neutral-50 hover:bg-neutral-100 text-neutral-700 text-xs font-semibold px-4 py-2.5 rounded-xl border border-neutral-200 transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة الفاتورة</span>
          </button>

          <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold border ${
            inv.status === 'PAID'
              ? 'bg-green-50 text-green-700 border-green-200'
              : inv.status === 'OVERDUE'
              ? 'bg-red-50 text-red-700 border-red-200'
              : 'bg-indigo-50 text-indigo-700 border-indigo-200'
          }`}>
            حالة السداد: {
              inv.status === 'PAID' ? 'مدفوعة بالكامل' 
              : inv.status === 'PARTIALLY_PAID' ? 'مدفوعة جزئياً' 
              : inv.status === 'SENT' ? 'بانتظار السداد' 
              : inv.status === 'OVERDUE' ? 'متأخرة السداد' 
              : inv.status === 'VOID' ? 'ملغية' : inv.status
            }
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Printable Invoice (Left / Main) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 border border-neutral-200 rounded-2xl shadow-sm space-y-8" id="printable-invoice">
            {/* Invoice Header */}
            <div className="flex justify-between items-start pb-6 border-b border-neutral-100">
              <div>
                <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">ZOOMA</h1>
                <p className="text-[10px] text-neutral-500 mt-0.5">فاتورة ضريبية مبسطة / Simple Tax Invoice</p>
              </div>
              <div className="text-left text-xs text-neutral-500 space-y-1">
                <div><span className="text-neutral-400">رقم الفاتورة:</span> <span className="font-mono text-neutral-900 font-bold">{inv.invoiceNumber || inv.number}</span></div>
                <div><span className="text-neutral-400">تاريخ الإصدار:</span> <span className="font-mono text-neutral-900">{new Date(inv.issueDate).toLocaleDateString('ar-SA')}</span></div>
                <div><span className="text-neutral-400">تاريخ الاستحقاق:</span> <span className="font-mono text-neutral-900">{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('ar-SA') : 'N/A'}</span></div>
              </div>
            </div>

            {/* Entities details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs">
              <div className="space-y-1">
                <span className="text-[10px] text-neutral-400 font-semibold block">مصدّرة من / FROM:</span>
                <div className="font-bold text-neutral-800">مؤسسة زوما لتقنية المعلومات</div>
                <div className="text-neutral-500">عمان، الأردن / الرياض، المملكة العربية السعودية</div>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-neutral-400 font-semibold block">مصدّرة إلى / TO:</span>
                <div className="font-bold text-neutral-800">{tenant.name}</div>
              </div>
            </div>

            {/* Lines items */}
            <div className="pt-4">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-500 font-semibold">
                    <th className="py-2">البند / الوصف</th>
                    <th className="py-2 text-center">الكمية</th>
                    <th className="py-2 text-left">سعر الوحدة</th>
                    <th className="py-2 text-left">الإجمالي</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-neutral-700">
                  {inv.lines.map((l) => {
                    const unitPrice = l.unitPriceMinor / divisor
                    const total = l.totalMinor / divisor
                    return (
                      <tr key={l.id} className="py-3">
                        <td className="py-3">
                          <div className="font-bold text-neutral-800">{l.descriptionAr}</div>
                          <div className="text-[10px] text-neutral-400">{l.descriptionEn}</div>
                        </td>
                        <td className="py-3 text-center font-mono">{l.quantity}</td>
                        <td className="py-3 text-left font-mono">{unitPrice.toFixed(inv.currency === 'JOD' ? 3 : 2)} {inv.currency}</td>
                        <td className="py-3 text-left font-mono font-semibold text-neutral-900">{total.toFixed(inv.currency === 'JOD' ? 3 : 2)} {inv.currency}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Calculations summary */}
            <div className="border-t border-neutral-100 pt-6 flex flex-col items-end gap-2 text-xs text-neutral-700">
              <div className="flex justify-between w-64">
                <span className="text-neutral-500">المجموع الفرعي:</span>
                <span className="font-mono">{(inv.subtotalMinor / divisor).toFixed(inv.currency === 'JOD' ? 3 : 2)} {inv.currency}</span>
              </div>
              <div className="flex justify-between w-64">
                <span className="text-neutral-500">الضريبة المضافة:</span>
                <span className="font-mono">{(inv.taxMinor / divisor).toFixed(inv.currency === 'JOD' ? 3 : 2)} {inv.currency}</span>
              </div>
              {inv.discountMinor > 0 && (
                <div className="flex justify-between w-64 text-red-500">
                  <span>الخصومات والتسويات:</span>
                  <span className="font-mono">-{(inv.discountMinor / divisor).toFixed(inv.currency === 'JOD' ? 3 : 2)} {inv.currency}</span>
                </div>
              )}
              <div className="flex justify-between w-64 border-t border-neutral-200 pt-3 text-sm font-bold text-neutral-900">
                <span>المجموع الكلي:</span>
                <span className="font-mono">{(inv.totalMinor / divisor).toFixed(inv.currency === 'JOD' ? 3 : 2)} {inv.currency}</span>
              </div>
              <div className="flex justify-between w-64 text-green-600 font-semibold">
                <span>المبلغ المدفوع:</span>
                <span className="font-mono">{(inv.paidMinor / divisor).toFixed(inv.currency === 'JOD' ? 3 : 2)} {inv.currency}</span>
              </div>
              <div className="flex justify-between w-64 text-indigo-600 font-bold border-t border-dashed border-neutral-200 pt-2">
                <span>الرصيد المتبقي:</span>
                <span className="font-mono">{(inv.balanceMinor / divisor).toFixed(inv.currency === 'JOD' ? 3 : 2)} {inv.currency}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Payment History (Right Column) */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-neutral-200 shadow-sm space-y-4">
            <h3 className="font-bold text-neutral-900 text-sm flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-neutral-400" />
              <span>دفعات الفاتورة</span>
            </h3>

            {inv.payments.length === 0 ? (
              <p className="text-xs text-neutral-500 py-2">لا توجد دفعات مسجلة بعد.</p>
            ) : (
              <div className="space-y-2">
                {inv.payments.map((p) => (
                  <div key={p.id} className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 text-xs font-mono text-neutral-500 space-y-1">
                    <div className="flex justify-between items-center font-sans font-bold text-neutral-800">
                      <span>النوع: {p.method}</span>
                      <span className="text-green-600">{(p.amountMinor / divisor).toFixed(inv.currency === 'JOD' ? 3 : 2)} {p.currency}</span>
                    </div>
                    <div>تاريخ السداد: {new Date(p.paidAt).toLocaleDateString('ar-SA')}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
