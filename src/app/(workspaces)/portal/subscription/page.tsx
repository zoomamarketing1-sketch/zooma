import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"
import { CreditCard, Calendar, History, ShieldCheck } from "lucide-react"

const subStatusMap: Record<string, { label: string; class: string }> = {
  DRAFT: { label: 'مسودة عقد', class: 'text-slate-500 bg-slate-50 border-slate-200' },
  TRIALING: { label: 'فترة تجريبية', class: 'text-blue-600 bg-blue-50 border-blue-200' },
  ACTIVE: { label: 'نشط وصالح', class: 'text-green-700 bg-green-50 border-green-200' },
  PAUSED: { label: 'موقوف مؤقتاً', class: 'text-amber-700 bg-amber-50 border-amber-200' },
  PAST_DUE: { label: 'متأخرات الدفع', class: 'text-orange-700 bg-orange-50 border-orange-200' },
  CANCEL_PENDING: { label: 'إلغاء معلق بنهاية الدورة', class: 'text-yellow-700 bg-yellow-50 border-yellow-200' },
  CANCELLED: { label: 'ملغي / غير نشط', class: 'text-red-700 bg-red-50 border-red-200' },
  EXPIRED: { label: 'منتهي الصلاحية', class: 'text-neutral-500 bg-neutral-100 border-neutral-200' },
}

export default async function PortalSubscriptionPage() {
  const { tenant } = await requireClientPortalContext()

  // Fetch subscription with terms and changes
  const sub = await prisma.subscription.findFirst({
    where: { tenantId: tenant.id },
    include: {
      packageVersion: { include: { package: true } },
      terms: { orderBy: { startDate: 'desc' } },
      changes: { orderBy: { effectiveAt: 'desc' } }
    },
    orderBy: { createdAt: 'desc' }
  })

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">حالة العقد والاشتراك</h1>
        <p className="text-sm text-neutral-500 mt-1">
          متابعة حالة العقد التجاري، تواريخ التجديد والانتهاء، وسجل تغيرات الحالة الخاصة باشتراكك.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-6 space-y-6">
            {!sub ? (
              <div className="p-12 text-center flex flex-col items-center">
                <div className="p-4 bg-neutral-50 rounded-full mb-4">
                  <CreditCard className="w-8 h-8 text-neutral-400" />
                </div>
                <h3 className="text-lg font-medium text-neutral-900 mb-1">لا يوجد اشتراك نشط</h3>
                <p className="text-neutral-500 text-sm max-w-md">
                  ليس لديك أي اشتراكات جارية حالياً. يرجى التواصل مع فريق المبيعات لتفعيل اشتراكك الأول.
                </p>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-lg font-bold text-neutral-900 mb-1">بيانات الاشتراك الحالية</h2>
                    <p className="text-sm text-neutral-500">
                      الباقة المشتركة: <span className="font-bold text-neutral-800">{sub.packageVersion?.package?.nameAr || 'باقة مخصصة'}</span>
                    </p>
                  </div>
                  {subStatusMap[sub.status] && (
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${subStatusMap[sub.status].class}`}>
                      {subStatusMap[sub.status].label}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-neutral-100 text-sm">
                  <div className="p-4 bg-neutral-50 rounded-xl">
                    <span className="text-neutral-500 block text-xs mb-1">بداية الدورة الحالية</span>
                    <span className="font-mono font-bold text-neutral-800 flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-neutral-400" />
                      {new Date(sub.currentPeriodStart).toLocaleDateString('ar-SA')}
                    </span>
                  </div>
                  <div className="p-4 bg-neutral-50 rounded-xl">
                    <span className="text-neutral-500 block text-xs mb-1">نهاية الدورة والتجديد</span>
                    <span className="font-mono font-bold text-neutral-800 flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-neutral-400" />
                      {new Date(sub.currentPeriodEnd).toLocaleDateString('ar-SA')}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* History log (Read-only as required) */}
          {sub && sub.changes.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-6 space-y-4">
              <h3 className="font-bold text-neutral-900 text-base flex items-center gap-1.5">
                <History className="w-5 h-5 text-indigo-500" />
                <span>سجل تغييرات الاشتراك والتعاقد</span>
              </h3>
              <div className="space-y-3">
                {sub.changes.map((c) => (
                  <div key={c.id} className="p-3.5 bg-neutral-50 rounded-xl border border-neutral-200 text-xs space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-neutral-800">إجراء: {
                        c.changeType === 'ACTIVATION' ? 'تفعيل العقد' 
                        : c.changeType === 'UPGRADE' ? 'ترقية الباقة' 
                        : c.changeType === 'DOWNGRADE' ? 'تخفيض الباقة' 
                        : c.changeType === 'PAUSE' ? 'إيقاف مؤقت' 
                        : c.changeType === 'RESUME' ? 'استئناف العقد' 
                        : c.changeType === 'CANCELLATION' ? 'إلغاء الاشتراك' : 'تجديد تلقائي'
                      }</span>
                      <span className="text-neutral-500 font-mono">{new Date(c.effectiveAt).toLocaleDateString('ar-SA')}</span>
                    </div>
                    {c.reason && <p className="text-neutral-600 mt-1">السبب: {c.reason}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-6 space-y-4 text-xs">
            <h3 className="font-bold text-neutral-900 text-sm flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-neutral-400" />
              <span>تعليمات الدعم والمبيعات</span>
            </h3>
            <p className="text-neutral-600 leading-relaxed">
              إذا كنت ترغب في إلغاء الاشتراك، إيقافه مؤقتاً أو ترقية الباقة وتعديل الميزات الإضافية، يرجى التواصل مع مسؤول حسابك المالي أو الدعم الفني يدوياً لإجراء المعاملة المالية.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
