import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { prisma } from "@/lib/db/prisma"
import { notFound } from "next/navigation"
import Link from "next/link"
import {
  finalizeInvoiceAction,
  sendInvoiceAction,
  recordPaymentAction,
  voidInvoiceAction
} from "./actions"
import {
  ArrowRight,
  Printer,
  DollarSign,
  Send,
  FileCheck,
  Ban,
  Calendar,
  Layers,
  History,
  ShieldCheck
} from "lucide-react"

export default async function AdminInvoiceDetailPage({
  params,
}: {
  params: Promise<{ invoiceId: string }>
}) {
  const ctx = await requireAdminContext({ permission: 'admin.invoices.read' })
  const { invoiceId } = await params

  const inv = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: {
      tenant: true,
      clientProfile: true,
      lines: true,
      payments: true,
      statusHistory: { orderBy: { createdAt: 'desc' } }
    }
  })

  if (!inv) notFound()

  const divisor = inv.currency === 'JOD' ? 1000 : 100

  // Actions handlers
  async function handleFinalize() {
    "use server"
    await finalizeInvoiceAction(invoiceId, ctx.user.id)
  }

  async function handleSend() {
    "use server"
    await sendInvoiceAction(invoiceId, ctx.user.id)
  }

  async function handleVoid(formData: FormData) {
    "use server"
    const reason = formData.get("reason") as string || "إلغاء إداري للفاتورة"
    await voidInvoiceAction(invoiceId, reason, ctx.user.id)
  }

  async function handleRecordPayment(formData: FormData) {
    "use server"
    const amountMajor = parseFloat(formData.get("amountMajor") as string) || 0
    const method = formData.get("method") as any
    // eslint-disable-next-line react-hooks/purity
    const reference = (formData.get("reference") as string) || `REF-${Date.now()}`
    // eslint-disable-next-line react-hooks/purity
    const paidAt = new Date((formData.get("paidAt") as string) || Date.now())

    if (amountMajor <= 0) throw new Error("Amount must be positive")

    await recordPaymentAction(invoiceId, {
      amountMinor: Math.round(amountMajor * divisor),
      currency: inv!.currency,
      method,
      reference,
      paidAt,
      actorId: ctx.user.id
    })
  }

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/invoices"
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white transition-all text-slate-400 hover:scale-[1.02]"
          >
            <ArrowRight className="w-5 h-5" />
          </Link>
          <div>
            <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 mb-1">
              فاتورة {inv.invoiceNumber || inv.number || '—'}
            </h2>
            <p className="text-sm text-slate-400">إصدار وتصديق الفواتير، تحصيل المدفوعات وتأكيد المطالبات يدوياً.</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Print option */}
          <button
            onClick={() => {}} // Printable view triggers native window print
            className="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-slate-300 text-sm font-semibold px-4 py-2.5 rounded-xl border border-white/10 transition-all hover:scale-[1.02]"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة الفاتورة</span>
          </button>

          <span className={`inline-flex items-center px-4 py-2 rounded-xl text-sm font-semibold border ${
            inv.status === 'PAID'
              ? 'bg-green-500/10 text-green-400 border-green-500/20'
              : inv.status === 'DRAFT'
              ? 'bg-slate-500/10 text-slate-400 border-slate-500/20'
              : inv.status === 'VOID'
              ? 'bg-red-500/10 text-red-400 border-red-500/20'
              : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
          }`}>
            حالة الفاتورة: {inv.status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Invoice Printable View (Right/Main) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-8 border border-white/5 rounded-3xl bg-slate-900/60 shadow-xl space-y-8 relative overflow-hidden" id="printable-invoice">
            {/* Logo and watermark / details */}
            <div className="flex justify-between items-start pb-6 border-b border-white/10">
              <div>
                <h1 className="text-3xl font-extrabold text-white tracking-tight">ZOOMA</h1>
                <p className="text-xs text-slate-400 mt-1 font-mono">فاتورة ضريبية مبسطة / Invoice</p>
              </div>
              <div className="text-left text-xs text-slate-400 space-y-1">
                <div><span className="text-slate-500">رقم الفاتورة:</span> <span className="font-mono text-white font-bold">{inv.invoiceNumber || inv.number || 'مسودة'}</span></div>
                <div><span className="text-slate-500">تاريخ الإصدار:</span> <span className="font-mono text-white">{new Date(inv.issueDate).toLocaleDateString('ar-SA')}</span></div>
                <div><span className="text-slate-500">تاريخ الاستحقاق:</span> <span className="font-mono text-white">{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('ar-SA') : 'N/A'}</span></div>
              </div>
            </div>

            {/* Billing details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
              <div className="space-y-1">
                <span className="text-xs text-slate-500 font-semibold block">مصدّرة من / FROM:</span>
                <div className="font-bold text-white">مؤسسة زوما لتقنية المعلومات</div>
                <div className="text-xs text-slate-400">عمان، الأردن / الرياض، المملكة العربية السعودية</div>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-slate-500 font-semibold block">مصدّرة إلى / TO:</span>
                <div className="font-bold text-white">{inv.tenant.name}</div>
                {inv.clientProfile && (
                  <div className="text-xs text-slate-400">الممثل المالي: {inv.clientProfile.companyName}</div>
                )}
              </div>
            </div>

            {/* Line Items Table */}
            <div className="pt-4">
              <table className="w-full text-right text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400 font-semibold text-xs">
                    <th className="py-2">البند / الوصف</th>
                    <th className="py-2 text-center">الكمية</th>
                    <th className="py-2 text-left">سعر الوحدة</th>
                    <th className="py-2 text-left">الإجمالي</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-200">
                  {inv.lines.map((l) => {
                    const unitPrice = l.unitPriceMinor / divisor
                    const total = l.totalMinor / divisor
                    return (
                      <tr key={l.id} className="py-4">
                        <td className="py-4">
                          <div className="font-bold text-white">{l.descriptionAr}</div>
                          <div className="text-xs text-slate-500">{l.descriptionEn}</div>
                        </td>
                        <td className="py-4 text-center font-mono">{l.quantity}</td>
                        <td className="py-4 text-left font-mono">{unitPrice.toFixed(inv.currency === 'JOD' ? 3 : 2)} {inv.currency}</td>
                        <td className="py-4 text-left font-mono font-semibold text-white">{total.toFixed(inv.currency === 'JOD' ? 3 : 2)} {inv.currency}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Summary details */}
            <div className="border-t border-white/10 pt-6 flex flex-col items-end gap-2 text-sm text-slate-300">
              <div className="flex justify-between w-64">
                <span className="text-slate-500">المجموع الفرعي:</span>
                <span className="font-mono">{(inv.subtotalMinor / divisor).toFixed(inv.currency === 'JOD' ? 3 : 2)} {inv.currency}</span>
              </div>
              <div className="flex justify-between w-64">
                <span className="text-slate-500">الضريبة المضافة:</span>
                <span className="font-mono">{(inv.taxMinor / divisor).toFixed(inv.currency === 'JOD' ? 3 : 2)} {inv.currency}</span>
              </div>
              {inv.discountMinor > 0 && (
                <div className="flex justify-between w-64 text-red-400">
                  <span>الخصومات والتسويات:</span>
                  <span className="font-mono">-{(inv.discountMinor / divisor).toFixed(inv.currency === 'JOD' ? 3 : 2)} {inv.currency}</span>
                </div>
              )}
              <div className="flex justify-between w-64 border-t border-white/10 pt-3 text-lg font-bold text-white">
                <span>المجموع الكلي:</span>
                <span className="font-mono">{(inv.totalMinor / divisor).toFixed(inv.currency === 'JOD' ? 3 : 2)} {inv.currency}</span>
              </div>
              <div className="flex justify-between w-64 text-green-400 font-semibold">
                <span>المبلغ المدفوع:</span>
                <span className="font-mono">{(inv.paidMinor / divisor).toFixed(inv.currency === 'JOD' ? 3 : 2)} {inv.currency}</span>
              </div>
              <div className="flex justify-between w-64 text-indigo-400 font-bold border-t border-dashed border-white/10 pt-2">
                <span>الرصيد المتبقي:</span>
                <span className="font-mono">{(inv.balanceMinor / divisor).toFixed(inv.currency === 'JOD' ? 3 : 2)} {inv.currency}</span>
              </div>
            </div>
          </div>

          {/* Payments list log */}
          <div className="glass-panel p-6 border border-white/5 rounded-2xl space-y-4">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-green-400" />
              <span>المدفوعات والتحصيلات المسجلة</span>
            </h3>

            {inv.payments.length === 0 ? (
              <div className="text-xs text-slate-500 py-4 text-center">لا توجد مدفوعات مسجلة على هذه الفاتورة.</div>
            ) : (
              <div className="space-y-2">
                {inv.payments.map((p) => (
                  <div key={p.id} className="flex justify-between items-center p-3 bg-white/5 rounded-xl text-xs font-mono text-slate-400 border border-white/5">
                    <div>
                      <span className="text-green-400 block font-sans font-bold mb-0.5">النوع: {p.method} — المرجع: {p.reference}</span>
                      <span>تاريخ الدفع: {new Date(p.paidAt).toLocaleDateString('ar-SA')}</span>
                    </div>
                    <div className="text-left">
                      <span className="text-white font-bold text-sm">{(p.amountMinor / divisor).toFixed(inv.currency === 'JOD' ? 3 : 2)} {p.currency}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Invoice Controls & Actions (Left Column) */}
        <div className="space-y-6 lg:col-span-1">
          <div className="glass-panel p-6 border border-white/5 rounded-2xl space-y-6">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              <span>إجراءات الفاتورة</span>
            </h3>

            {/* DRAFT -> FINALIZED */}
            {inv.status === 'DRAFT' && (
              <form action={handleFinalize} className="space-y-2">
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-3 rounded-xl transition-all shadow-md"
                >
                  <FileCheck className="w-4 h-4" />
                  <span>اعتماد وتثبيت الفاتورة</span>
                </button>
              </form>
            )}

            {/* FINALIZED -> SEND */}
            {inv.status === 'FINALIZED' && (
              <form action={handleSend} className="space-y-2">
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 rounded-xl transition-all shadow-md"
                >
                  <Send className="w-4 h-4" />
                  <span>إرسال الفاتورة للعميل</span>
                </button>
              </form>
            )}

            {/* Receivable actions (finalized, sent, partially paid) -> record offline payment */}
            {['FINALIZED', 'SENT', 'PARTIALLY_PAID', 'OVERDUE'].includes(inv.status) && (
              <div className="space-y-4">
                <form action={handleRecordPayment} className="space-y-3 p-4 bg-white/5 rounded-xl border border-white/5">
                  <span className="text-xs font-semibold text-slate-300 block">تسجيل دفعة جديدة (يدوياً)</span>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400">قيمة الدفعة بالعملة الرئيسية</label>
                    <input
                      type="number"
                      step="any"
                      name="amountMajor"
                      required
                      placeholder={`e.g. 50.00 ${inv.currency}`}
                      className="w-full bg-slate-900 border border-white/10 text-white rounded-lg px-2.5 py-1.5 text-xs font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400">وسيلة الدفع</label>
                    <select
                      name="method"
                      required
                      className="w-full bg-slate-900 border border-white/10 text-white rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
                    >
                      <option value="CASH">نقدي (CASH)</option>
                      <option value="CLICK">كليك (CLICK)</option>
                      <option value="BANK_TRANSFER">تحويل بنكي (BANK_TRANSFER)</option>
                      <option value="MANUAL">تسوية يدوية (MANUAL)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400">رقم المرجع / الإيصال</label>
                    <input
                      type="text"
                      name="reference"
                      required
                      placeholder="e.g. TXN-83920"
                      className="w-full bg-slate-900 border border-white/10 text-white rounded-lg px-2.5 py-1.5 text-xs font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400">تاريخ الدفع</label>
                    <input
                      type="date"
                      name="paidAt"
                      required
                      className="w-full bg-slate-900 border border-white/10 text-white rounded-lg px-2.5 py-1.5 text-xs font-mono"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-1.5 bg-green-500 hover:bg-green-600 text-white font-semibold py-2 rounded-lg transition-all text-xs"
                  >
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>تأكيد تسجيل الدفعة</span>
                  </button>
                </form>

                {/* Void Action */}
                <form action={handleVoid} className="space-y-2 border-t border-white/5 pt-4">
                  <span className="text-xs font-semibold text-slate-300 block">إلغاء وإبطال الفاتورة (Void)</span>
                  <input
                    type="text"
                    name="reason"
                    required
                    placeholder="سبب إبطال الفاتورة..."
                    className="w-full bg-white/5 border border-white/10 text-white rounded-lg px-3 py-2 text-xs focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-semibold py-2 rounded-lg border border-red-500/20 transition-all text-xs"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>إبطال الفاتورة</span>
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Status History */}
          <div className="glass-panel p-6 border border-white/5 rounded-2xl space-y-4">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <History className="w-5 h-5 text-indigo-400" />
              <span>سجل الحالات المرفق</span>
            </h3>
            <div className="space-y-2">
              {inv.statusHistory.map((h) => (
                <div key={h.id} className="p-2.5 bg-white/5 rounded-lg text-xs font-mono text-slate-400 border border-white/5">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-indigo-300">{h.status}</span>
                    <span>{new Date(h.createdAt).toLocaleDateString('ar-SA')}</span>
                  </div>
                  {h.reason && <p className="text-[10px] text-slate-500 mt-1">{h.reason}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
