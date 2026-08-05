import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { prisma } from "@/lib/db/prisma"
import { notFound } from "next/navigation"
import Link from "next/link"
import { consumeUsageAction, adjustUsageAction } from "./actions"
import {
  ArrowRight,
  Gauge,
  Plus,
  Settings,
  Calendar,
  Layers,
  History,
  TrendingUp,
  AlertTriangle
} from "lucide-react"

export default async function AdminUsagePeriodDetailPage({
  params,
}: {
  params: Promise<{ usagePeriodId: string }>
}) {
  const ctx = await requireAdminContext({ permission: 'admin.dashboard.read' })
  const { usagePeriodId } = await params

  const period = await prisma.usagePeriod.findUnique({
    where: { id: usagePeriodId },
    include: {
      tenant: true,
      subscription: {
        include: {
          packageVersion: {
            include: { package: true }
          }
        }
      },
      metrics: {
        include: {
          adjustments: { orderBy: { createdAt: 'desc' } }
        }
      },
      events: {
        orderBy: { occurredAt: 'desc' },
        take: 30
      }
    }
  })

  if (!period) notFound()

  // Consumption handler
  async function handleConsume(formData: FormData) {
    "use server"
    const limitKey = formData.get("limitKey") as string
    const quantity = parseFloat(formData.get("quantity") as string) || 0

    await consumeUsageAction({
      tenantId: period!.tenantId,
      limitKey,
      quantity,
      sourceType: "MANUAL_ADMIN",
      actorId: ctx.user.id
    })
  }

  // Adjustment handler
  async function handleAdjust(formData: FormData) {
    "use server"
    const metricId = formData.get("metricId") as string
    const delta = parseFloat(formData.get("delta") as string) || 0
    const reason = formData.get("reason") as string || "تعديل إداري"

    await adjustUsageAction(metricId, delta, reason, ctx.user.id, usagePeriodId)
  }

  const pkgName = period.subscription?.packageVersion?.package?.nameAr || 'باقة مخصصة'

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/package-usage"
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white transition-all text-slate-400 hover:scale-[1.02]"
          >
            <ArrowRight className="w-5 h-5" />
          </Link>
          <div>
            <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 mb-1">
              استهلاك {period.tenant.name}
            </h2>
            <p className="text-sm text-slate-400">{pkgName} — فترة استهلاك دورية.</p>
          </div>
        </div>

        <span className={`inline-flex items-center px-4 py-2 rounded-xl text-sm font-semibold border ${
          period.status === 'OPEN'
            ? 'bg-green-500/10 text-green-400 border-green-500/20'
            : 'bg-slate-500/10 text-slate-400 border-slate-500/20'
        }`}>
          فترة الاستهلاك: {period.status === 'OPEN' ? 'مفتوحة للاستهلاك والتعديل' : 'مغلقة ومفوترة (FINALIZED)'}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Consumption Dashboard */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 border border-white/5 rounded-2xl space-y-6">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-400" />
              <span>مؤشرات الميزات والحدود الحالية</span>
            </h3>

            <div className="space-y-6">
              {period.metrics.map((m) => {
                const used = m.usedQuantity.toNumber()
                const included = m.includedQuantity.toNumber()
                const overage = m.overageQuantity.toNumber()
                const remaining = m.remainingQuantity.toNumber()
                
                const percent = included > 0 ? Math.min(100, Math.round((used / included) * 100)) : 0

                return (
                  <div key={m.id} className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-bold text-white text-sm block">{m.limitKey}</span>
                        <span className="text-[11px] text-slate-400">الوحدة: {m.unit}</span>
                      </div>
                      <div className="text-left font-mono text-xs">
                        <span className="text-slate-300 font-bold">{used}</span>
                        <span className="text-slate-500"> / {included > 0 ? included : "∞"}</span>
                      </div>
                    </div>

                    {included > 0 && (
                      <div className="space-y-1">
                        <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              percent >= 90 ? 'bg-red-500' : percent >= 75 ? 'bg-amber-500' : 'bg-indigo-500'
                            }`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                          <span>المتبقي المدرج: {remaining} {m.unit}</span>
                          <span>التجاوز الإجمالي: {overage} {m.unit}</span>
                        </div>
                      </div>
                    )}

                    {/* Adjustment Controls Form */}
                    {period.status === 'OPEN' && (
                      <form action={handleAdjust} className="flex gap-2 pt-2 border-t border-white/5 mt-2">
                        <input type="hidden" name="metricId" value={m.id} />
                        <input
                          type="number"
                          name="delta"
                          step="any"
                          required
                          placeholder="الفرق الدلتا يدوياً (e.g. -2 or 5)"
                          className="flex-1 bg-white/5 border border-white/10 text-white rounded-lg px-2.5 py-1.5 text-xs focus:outline-none font-mono"
                        />
                        <input
                          type="text"
                          name="reason"
                          required
                          placeholder="سبب التعديل..."
                          className="flex-1 bg-white/5 border border-white/10 text-white rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-all"
                        >
                          تعديل
                        </button>
                      </form>
                    )}

                    {/* Adjustments history */}
                    {m.adjustments.length > 0 && (
                      <div className="pt-2 space-y-1">
                        <span className="text-[10px] text-slate-500 font-semibold block">سجل التعديلات اليدوية للميزة:</span>
                        {m.adjustments.map((adj) => (
                          <div key={adj.id} className="flex justify-between items-center text-[10px] text-slate-400 font-mono bg-white/5 px-2 py-1 rounded">
                            <span>دلتا: {adj.quantityDelta.toNumber() > 0 ? `+${adj.quantityDelta.toString()}` : adj.quantityDelta.toString()} ({adj.reason})</span>
                            <span>{new Date(adj.createdAt).toLocaleDateString('ar-SA')}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Events Log */}
          <div className="glass-panel p-6 border border-white/5 rounded-2xl space-y-4">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <History className="w-5 h-5 text-indigo-400" />
              <span>سجل العمليات التفصيلية (Usage Events)</span>
            </h3>

            {period.events.length === 0 ? (
              <div className="text-xs text-slate-500 py-4 text-center">لا توجد عمليات استهلاك مسجلة.</div>
            ) : (
              <div className="space-y-2">
                {period.events.map((ev) => (
                  <div key={ev.id} className="flex justify-between items-center p-3 bg-white/5 rounded-xl text-xs font-mono text-slate-400 border border-white/5">
                    <div>
                      <span className="text-indigo-300 font-sans font-bold block mb-0.5">{ev.limitKey}</span>
                      <span>الكمية المستهلكة: {ev.quantity.toString()}</span>
                    </div>
                    <div className="text-left">
                      <span className="text-slate-500 block text-[10px]">{ev.sourceType} {ev.sourceId ? `(${ev.sourceId})` : ''}</span>
                      <span className="text-slate-500 text-[10px]">{new Date(ev.occurredAt).toLocaleString('ar-SA')}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Manual Record Form (Right Column) */}
        <div className="space-y-6 lg:col-span-1">
          {period.status === 'OPEN' ? (
            <div className="glass-panel p-6 border border-white/5 rounded-2xl space-y-4">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <Plus className="w-5 h-5 text-green-400" />
                <span>تسجيل استهلاك يدوي</span>
              </h3>

              <form action={handleConsume} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400 block">الميزة المستهدفة</label>
                  <select
                    name="limitKey"
                    required
                    className="w-full bg-slate-900 border border-white/10 text-white rounded-xl px-3 py-2 text-xs focus:outline-none"
                  >
                    {period.metrics.map(m => (
                      <option key={m.id} value={m.limitKey}>{m.limitKey}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400 block">الكمية المستهلكة</label>
                  <input
                    type="number"
                    name="quantity"
                    step="any"
                    required
                    placeholder="e.g. 10 or 150.5"
                    className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-3 py-2.5 text-xs font-mono"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-2.5 rounded-xl transition-all shadow-md text-xs"
                >
                  <Gauge className="w-3.5 h-3.5" />
                  <span>تسجيل استهلاك</span>
                </button>
              </form>
            </div>
          ) : (
            <div className="p-4 bg-white/5 rounded-xl text-center text-xs text-slate-500 flex items-center gap-1.5 justify-center border border-white/5">
              <AlertTriangle className="w-4 h-4 text-slate-400" />
              <span>فترة الاستهلاك مغلقة ومفوترة ولا يمكن تسجيل أحداث جديدة.</span>
            </div>
          )}

          <div className="glass-panel p-6 border border-white/5 rounded-2xl space-y-4 text-xs">
            <h3 className="font-bold text-white text-sm flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>تفاصيل الدورة الزمنية</span>
            </h3>
            <div className="space-y-2 text-slate-300">
              <div><span className="text-slate-500">البداية:</span> {new Date(period.periodStart).toLocaleDateString('ar-SA')}</div>
              <div><span className="text-slate-500">النهاية:</span> {new Date(period.periodEnd).toLocaleDateString('ar-SA')}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
