import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { prisma } from "@/lib/db/prisma"
import { notFound } from "next/navigation"
import Link from "next/link"
import {
  activateSubscriptionAction,
  renewSubscriptionAction,
  pauseSubscriptionAction,
  resumeSubscriptionAction,
  cancelAtPeriodEndAction,
  cancelImmediatelyAction
} from "./actions"
import {
  ArrowRight,
  Activity,
  Calendar,
  AlertTriangle,
  Play,
  Pause,
  XCircle,
  RefreshCw,
  Clock,
  History,
  Info
} from "lucide-react"

export default async function AdminSubscriptionDetailPage({
  params,
}: {
  params: Promise<{ subscriptionId: string }>
}) {
  const ctx = await requireAdminContext({ permission: 'admin.subscriptions.read' })
  const { subscriptionId } = await params

  const sub = await prisma.subscription.findUnique({
    where: { id: subscriptionId },
    include: {
      tenant: true,
      clientProfile: true,
      packageVersion: { include: { package: true } },
      terms: { orderBy: { startDate: 'desc' } },
      changes: { orderBy: { effectiveAt: 'desc' } },
      pauses: { orderBy: { pausedAt: 'desc' } },
      renewals: { orderBy: { renewedAt: 'desc' } },
      cancellations: { orderBy: { cancelledAt: 'desc' } }
    }
  })

  if (!sub) notFound()

  // Actions handlers
  async function handleActivate() {
    "use server"
    await activateSubscriptionAction(subscriptionId, ctx.user.id)
  }

  async function handleRenew() {
    "use server"
    await renewSubscriptionAction(subscriptionId, ctx.user.id)
  }

  async function handlePause(formData: FormData) {
    "use server"
    const reason = formData.get("reason") as string || "إيقاف إداري مؤقت"
    await pauseSubscriptionAction(subscriptionId, reason, ctx.user.id)
  }

  async function handleResume() {
    "use server"
    await resumeSubscriptionAction(subscriptionId, ctx.user.id)
  }

  async function handleCancelPeriodEnd(formData: FormData) {
    "use server"
    const reason = formData.get("reason") as string || "إلغاء بنهاية الدورة"
    await cancelAtPeriodEndAction(subscriptionId, reason, ctx.user.id)
  }

  async function handleCancelImmediately(formData: FormData) {
    "use server"
    const reason = formData.get("reason") as string || "إلغاء فوري"
    await cancelImmediatelyAction(subscriptionId, reason, ctx.user.id)
  }

  const pkgName = sub.packageVersion?.package?.nameAr || 'باقة مخصصة'

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/subscriptions"
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white transition-all text-slate-400 hover:scale-[1.02]"
          >
            <ArrowRight className="w-5 h-5" />
          </Link>
          <div>
            <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 mb-1">
              تفاصيل اشتراك {sub.tenant.name}
            </h2>
            <p className="text-sm text-slate-400">إدارة تفاصيل العقد التجاري والتنقل بين حالات الاشتراك المختلفة.</p>
          </div>
        </div>

        <span className={`inline-flex items-center px-4 py-2 rounded-xl text-sm font-semibold border ${
          sub.status === 'ACTIVE'
            ? 'bg-green-500/10 text-green-400 border-green-500/20'
            : sub.status === 'PAUSED'
            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
            : sub.status === 'PAST_DUE'
            ? 'bg-orange-500/10 text-orange-400 border-orange-500/20'
            : sub.status === 'CANCEL_PENDING'
            ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
            : 'bg-red-500/10 text-red-400 border-red-500/20'
        }`}>
          حالة الاشتراك: {
            sub.status === 'ACTIVE' ? 'نشط' 
            : sub.status === 'PAUSED' ? 'موقوف مؤقتاً' 
            : sub.status === 'PAST_DUE' ? 'متأخر الدفع' 
            : sub.status === 'CANCEL_PENDING' ? 'إلغاء معلق' 
            : sub.status === 'CANCELLED' ? 'ملغي' 
            : sub.status === 'TRIALING' ? 'تجريبي'
            : sub.status === 'DRAFT' ? 'مسودة' : 'منتهي'
          }
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Actions Controls (Left / Top) */}
        <div className="space-y-6 lg:col-span-1">
          <div className="glass-panel p-6 border border-white/5 rounded-2xl space-y-6">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-400" />
              <span>لوحة التحكم بالاشتراك</span>
            </h3>

            {/* DRAFT -> ACTIVATE */}
            {sub.status === 'DRAFT' && (
              <form action={handleActivate} className="space-y-2">
                <div className="text-xs text-slate-400 flex items-center gap-1.5 mb-2">
                  <Info className="w-3.5 h-3.5" />
                  <span>الاشتراك الحالي في وضع المسودة ويحتاج للتفعيل.</span>
                </div>
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold py-3 rounded-xl transition-all shadow-md"
                >
                  <Play className="w-4 h-4" />
                  <span>تفعيل الاشتراك الآن</span>
                </button>
              </form>
            )}

            {/* ACTIVE -> PAUSE / CANCEL / RENEW */}
            {(sub.status === 'ACTIVE' || sub.status === 'PAST_DUE') && (
              <div className="space-y-4">
                <form action={handleRenew} className="pt-2">
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-2.5 rounded-xl transition-all shadow-md"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>تجديد الاشتراك يدوياً</span>
                  </button>
                </form>

                <form action={handlePause} className="space-y-2 border-t border-white/5 pt-4">
                  <span className="text-xs font-semibold text-slate-300 block">إيقاف مؤقت للاشتراك</span>
                  <input
                    type="text"
                    name="reason"
                    required
                    placeholder="سبب الإيقاف المؤقت..."
                    className="w-full bg-white/5 border border-white/10 text-white rounded-lg px-3 py-2 text-xs focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 font-semibold py-2 rounded-lg border border-amber-500/20 transition-all text-xs"
                  >
                    <Pause className="w-3.5 h-3.5" />
                    <span>تطبيق إيقاف مؤقت</span>
                  </button>
                </form>

                <form action={handleCancelPeriodEnd} className="space-y-2 border-t border-white/5 pt-4">
                  <span className="text-xs font-semibold text-slate-300 block">جدولة إلغاء بنهاية الدورة</span>
                  <input
                    type="text"
                    name="reason"
                    required
                    placeholder="سبب الإلغاء..."
                    className="w-full bg-white/5 border border-white/10 text-white rounded-lg px-3 py-2 text-xs focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 font-semibold py-2 rounded-lg border border-yellow-500/20 transition-all text-xs"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>إلغاء بنهاية المدة الحالية</span>
                  </button>
                </form>

                <form action={handleCancelImmediately} className="space-y-2 border-t border-white/5 pt-4">
                  <span className="text-xs font-semibold text-red-400 block flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>إلغاء فوري كلي وتام</span>
                  </span>
                  <input
                    type="text"
                    name="reason"
                    required
                    placeholder="سبب الإلغاء الفوري والنهائي..."
                    className="w-full bg-white/5 border border-white/10 text-white rounded-lg px-3 py-2 text-xs focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white font-semibold py-2 rounded-lg transition-all text-xs"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>إنهاء الاشتراك فوراً</span>
                  </button>
                </form>
              </div>
            )}

            {/* PAUSED -> RESUME */}
            {sub.status === 'PAUSED' && (
              <form action={handleResume} className="space-y-2">
                <div className="text-xs text-slate-400 flex items-center gap-1.5 mb-2">
                  <Info className="w-3.5 h-3.5" />
                  <span>الاشتراك حالياً موقوف مؤقتاً ومحجوب عن بوابة العميل.</span>
                </div>
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold py-3 rounded-xl transition-all shadow-md"
                >
                  <Play className="w-4 h-4" />
                  <span>استئناف الاشتراك الآن</span>
                </button>
              </form>
            )}

            {/* CANCELLED or EXPIRED */}
            {(sub.status === 'CANCELLED' || sub.status === 'EXPIRED') && (
              <div className="p-4 bg-white/5 rounded-xl text-center text-xs text-slate-500 flex items-center gap-1.5 justify-center">
                <AlertTriangle className="w-4 h-4 text-slate-400" />
                <span>عقد الاشتراك ملغي أو منتهي الصلاحية ولا يمكن تعديله.</span>
              </div>
            )}
          </div>
        </div>

        {/* Detailed Metadata & History Logs (Right / Main) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Metadata details */}
          <div className="glass-panel p-6 border border-white/5 rounded-2xl space-y-4">
            <h3 className="font-bold text-white text-base">بيانات التعاقد الحالية</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="p-3 bg-white/5 rounded-xl">
                <span className="text-slate-400 block text-xs mb-1">باقة الخدمات</span>
                <span className="font-bold text-white">{pkgName}</span>
                {sub.packageVersion && (
                  <span className="text-xs text-slate-400 ml-1.5 font-mono">V{sub.packageVersion.versionNumber}</span>
                )}
              </div>
              <div className="p-3 bg-white/5 rounded-xl">
                <span className="text-slate-400 block text-xs mb-1">الشركة العميل</span>
                <span className="font-bold text-white">{sub.tenant.name}</span>
              </div>
              <div className="p-3 bg-white/5 rounded-xl">
                <span className="text-slate-400 block text-xs mb-1">بداية الدورة الحالية</span>
                <span className="font-mono text-white flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-slate-500" />
                  {new Date(sub.currentPeriodStart).toLocaleDateString('ar-SA')}
                </span>
              </div>
              <div className="p-3 bg-white/5 rounded-xl">
                <span className="text-slate-400 block text-xs mb-1">نهاية الدورة الحالية</span>
                <span className="font-mono text-white flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-slate-500" />
                  {new Date(sub.currentPeriodEnd).toLocaleDateString('ar-SA')}
                </span>
              </div>
            </div>
          </div>

          {/* History Changes Log */}
          <div className="glass-panel p-6 border border-white/5 rounded-2xl space-y-4">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <History className="w-5 h-5 text-indigo-400" />
              <span>سجل تعديلات الاشتراك</span>
            </h3>

            {sub.changes.length === 0 ? (
              <div className="text-xs text-slate-500 py-4 text-center">لا توجد تعديلات مسجلة.</div>
            ) : (
              <div className="space-y-3">
                {sub.changes.map((c) => (
                  <div key={c.id} className="p-3.5 bg-white/5 rounded-xl border border-white/5 text-xs space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-indigo-300">تعديل: {
                        c.changeType === 'ACTIVATION' ? 'تفعيل العقد' 
                        : c.changeType === 'UPGRADE' ? 'ترقية الباقة' 
                        : c.changeType === 'DOWNGRADE' ? 'تخفيض الباقة' 
                        : c.changeType === 'PAUSE' ? 'إيقاف مؤقت' 
                        : c.changeType === 'RESUME' ? 'استئناف العقد' 
                        : c.changeType === 'CANCELLATION' ? 'إلغاء الاشتراك' : 'تجديد تلقائي'
                      }</span>
                      <span className="text-slate-500 font-mono">{new Date(c.effectiveAt).toLocaleDateString('ar-SA')}</span>
                    </div>
                    {c.reason && <p className="text-slate-400 mt-1">السبب: {c.reason}</p>}
                    <div className="text-[10px] text-slate-500 flex justify-between pt-1 font-mono border-t border-white/5 mt-1">
                      <span>السياسة: {c.prorationPolicy}</span>
                      <span>بواسطة: {c.requestedByUserId}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pause Details Log */}
          {sub.pauses.length > 0 && (
            <div className="glass-panel p-6 border border-white/5 rounded-2xl space-y-4">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-400" />
                <span>سجل الإيقافات المؤقتة</span>
              </h3>
              <div className="space-y-2">
                {sub.pauses.map((p) => (
                  <div key={p.id} className="flex justify-between items-center p-3 bg-white/5 rounded-xl text-xs font-mono text-slate-400 border border-white/5">
                    <div>
                      <span className="text-amber-400 block font-sans font-semibold mb-0.5">السبب: {p.reason}</span>
                      <span>بدأ: {new Date(p.pausedAt).toLocaleDateString('ar-SA')}</span>
                    </div>
                    <div>
                      {p.resumedAt ? (
                        <span className="text-green-400">استؤنف: {new Date(p.resumedAt).toLocaleDateString('ar-SA')}</span>
                      ) : (
                        <span className="text-amber-400 animate-pulse">قيد الإيقاف حالياً</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
