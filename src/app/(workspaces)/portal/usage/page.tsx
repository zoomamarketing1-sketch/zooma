import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"
import { Activity, Gauge, AlertTriangle, Calendar } from "lucide-react"

export default async function PortalUsagePage() {
  const { tenant } = await requireClientPortalContext()

  // Fetch the current open usage period and metrics
  const period = await prisma.usagePeriod.findFirst({
    where: { tenantId: tenant.id, status: 'OPEN' },
    include: {
      metrics: true,
      subscription: {
        include: {
          packageVersion: { include: { entitlements: true } }
        }
      }
    },
    orderBy: { periodStart: 'desc' }
  })

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">الاستهلاك والحدود</h1>
        <p className="text-sm text-neutral-500 mt-1">
          متابعة استهلاكك الفعلي من ميزات وموارد باقتك خلال الفترة الزمنية الحالية.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden">
        {!period || period.metrics.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="p-4 bg-neutral-50 rounded-full mb-4">
              <Activity className="w-8 h-8 text-neutral-400" />
            </div>
            <h3 className="text-lg font-medium text-neutral-900 mb-1">لا توجد بيانات استهلاك مسجلة</h3>
            <p className="text-neutral-500 text-sm max-w-md">
              لم نقم بتسجيل أي ميزات استهلاكية لحسابك في الفترة الحالية بعد.
            </p>
          </div>
        ) : (
          <div className="p-6 space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-neutral-100">
              <div className="flex items-center gap-2 text-sm text-neutral-600">
                <Calendar className="w-4 h-4 text-neutral-400" />
                <span>فترة الاستهلاك الحالية:</span>
                <span className="font-mono font-semibold text-neutral-800">
                  {new Date(period.periodStart).toLocaleDateString('ar-SA')} - {new Date(period.periodEnd).toLocaleDateString('ar-SA')}
                </span>
              </div>
              <span className="px-2.5 py-1 bg-green-50 text-green-700 rounded-full text-xs font-semibold border border-green-200">
                فترة جارية
              </span>
            </div>

            <div className="space-y-6 pt-2">
              {period.metrics.map((m) => {
                const used = m.usedQuantity.toNumber()
                const included = m.includedQuantity.toNumber()
                const overage = m.overageQuantity.toNumber()
                const remaining = m.remainingQuantity.toNumber()

                // Try to resolve matching entitlement for custom client labels
                const entitlement = period.subscription?.packageVersion?.entitlements.find(e => e.featureKey === m.limitKey)
                let limitDetails: any = {}
                try {
                  limitDetails = entitlement ? JSON.parse(entitlement.value) : {}
                } catch {
                  limitDetails = {}
                }

                if (entitlement && !limitDetails.visibleToClient) return null

                const clientLabel = limitDetails.labelAr || entitlement?.clientLabel || m.limitKey
                const percent = included > 0 ? Math.min(100, Math.round((used / included) * 100)) : 0

                return (
                  <div key={m.id} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <div>
                        <span className="font-bold text-neutral-800">{clientLabel}</span>
                        {overage > 0 && (
                          <span className="text-xs text-red-500 font-medium ml-2 flex items-center gap-0.5 inline-flex">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>تجاوزت الحد بمقدار {overage} {m.unit}</span>
                          </span>
                        )}
                      </div>
                      <div className="text-left font-mono text-xs">
                        <span className="text-neutral-800 font-bold">{used}</span>
                        <span className="text-neutral-400"> / {included > 0 ? included : "∞"} {m.unit}</span>
                      </div>
                    </div>

                    {included > 0 && (
                      <div className="space-y-1">
                        <div className="w-full bg-neutral-100 rounded-full h-2.5 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              percent >= 90 ? 'bg-red-500' : percent >= 75 ? 'bg-amber-500' : 'bg-indigo-600'
                            }`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] text-neutral-400 font-mono">
                          <span>المتبقي المشمول: {remaining} {m.unit}</span>
                          {percent >= 90 && (
                            <span className="text-red-500 font-bold">اقتربت من استهلاك الحد الأقصى!</span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
