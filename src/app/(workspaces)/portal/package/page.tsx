import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"
import { Package, ListCollapse } from "lucide-react"

export default async function PortalPackagePage() {
  const { tenant } = await requireClientPortalContext()

  // Fetch active assignment with versions and entitlements
  const assignment = await prisma.clientPackageAssignment.findFirst({
    where: { tenantId: tenant.id, status: 'ACTIVE' },
    include: {
      packageVersion: {
        include: {
          package: true,
          entitlements: true
        }
      }
    }
  })

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">باقتي الحالية</h1>
        <p className="text-sm text-neutral-500 mt-1">
          تفاصيل باقة الخدمات التجارية النشطة والميزات المتاحة لحسابك.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden">
        {!assignment ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="p-4 bg-neutral-50 rounded-full mb-4">
              <Package className="w-8 h-8 text-neutral-400" />
            </div>
            <h3 className="text-lg font-medium text-neutral-900 mb-1">لا توجد باقة خدمات نشطة</h3>
            <p className="text-neutral-500 text-sm max-w-md">
              ليس لديك أي باقة خدمات نشطة حالياً. يرجى التواصل مع الدعم أو المبيعات لتفعيل باقة تناسب عملك.
            </p>
          </div>
        ) : (
          <div className="p-6 space-y-8">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-bold text-neutral-900 mb-1">
                  {assignment.packageVersion.package.nameAr}
                </h2>
                <div className="text-sm text-neutral-600 max-w-2xl">
                  {assignment.packageVersion.publicDescription || assignment.packageVersion.package.description}
                </div>
              </div>
              <span className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-semibold border border-green-200">
                باقة مفعلة ونشطة
              </span>
            </div>

            {/* Limits Details */}
            <div className="border-t border-neutral-100 pt-6">
              <h3 className="text-sm font-bold text-neutral-900 mb-4 flex items-center gap-1.5">
                <ListCollapse className="w-4 h-4 text-indigo-500" />
                <span>ميزات وبنود الخدمة المشمولة</span>
              </h3>

              {assignment.packageVersion.entitlements.length === 0 ? (
                <p className="text-xs text-neutral-400">لا توجد حدود استهلاك معرفة لهذه الباقة.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {assignment.packageVersion.entitlements.map((ent) => {
                    let limitDetails: any = {}
                    try {
                      limitDetails = JSON.parse(ent.value)
                    } catch {
                      limitDetails = { labelAr: ent.clientLabel || ent.featureKey, includedQuantity: ent.value }
                    }

                    if (!limitDetails.visibleToClient) return null

                    const resetLabel = limitDetails.resetPolicy === 'MONTHLY' ? 'تتجدد شهرياً' 
                                     : limitDetails.resetPolicy === 'NEVER' ? 'مستمرة / بدون تجديد' : 'مع دورة الفوترة'

                    return (
                      <div key={ent.id} className="p-4 bg-neutral-50 rounded-xl border border-neutral-200 flex justify-between items-center">
                        <div>
                          <span className="font-semibold text-neutral-800 text-sm block">{limitDetails.labelAr || ent.clientLabel || ent.featureKey}</span>
                          <span className="text-[10px] text-neutral-500">{resetLabel}</span>
                        </div>
                        <div className="text-sm font-mono font-bold text-indigo-600">
                          {limitDetails.limitType === 'UNLIMITED' ? 'غير محدود' 
                           : limitDetails.limitType === 'BOOLEAN' ? (limitDetails.includedQuantity ? 'مفعلة' : 'معطلة') 
                           : `${limitDetails.includedQuantity} ${limitDetails.unit || 'وحدة'}`}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
