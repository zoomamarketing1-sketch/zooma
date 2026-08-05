import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { PortalService } from "@/modules/portal/application/portal-service"
import { PackageOpen } from "lucide-react"

export default async function PortalPackagePage() {
  const { tenant } = await requireClientPortalContext()
  const data = await PortalService.getPortalBillingData(tenant.id)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">باقتي</h1>
          <p className="text-sm text-neutral-500 mt-1">
            تفاصيل الباقة الحالية والميزات المتاحة
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
        {!data.packageAssignment ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="p-4 bg-neutral-100 rounded-full mb-4">
              <PackageOpen className="w-8 h-8 text-neutral-400" />
            </div>
            <h3 className="text-lg font-medium text-neutral-900 mb-1">لا توجد باقة نشطة</h3>
            <p className="text-neutral-500 text-sm max-w-md">
              ليس لديك أي باقة نشطة حالياً. يرجى التواصل مع فريق المبيعات لترقية أو تفعيل باقتك.
            </p>
          </div>
        ) : (
          <div className="p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-xl font-bold text-neutral-900 mb-2">{data.packageAssignment.nameAr}</h2>
                <div className="text-sm text-neutral-600 max-w-2xl">
                  {data.packageAssignment.publicDescription || data.packageAssignment.description}
                </div>
              </div>
              <span className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm font-medium">
                باقة نشطة
              </span>
            </div>
            
            <div className="mt-8 border-t border-neutral-100 pt-6">
              <h3 className="text-sm font-semibold text-neutral-900 mb-4">تفاصيل إضافية</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-neutral-500 mb-1">تاريخ التفعيل</div>
                  <div className="text-sm font-medium text-neutral-900">
                    {new Date(data.packageAssignment.assignedAt).toLocaleDateString('ar-SA')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
