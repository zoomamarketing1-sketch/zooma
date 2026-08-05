import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { PortalService } from "@/modules/portal/application/portal-service"
import { CreditCard } from "lucide-react"

export default async function PortalSubscriptionPage() {
  const { tenant } = await requireClientPortalContext()
  const data = await PortalService.getPortalBillingData(tenant.id)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">الاشتراك</h1>
          <p className="text-sm text-neutral-500 mt-1">
            إدارة اشتراكك وحالة الفوترة
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
        {!data.subscription ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="p-4 bg-neutral-100 rounded-full mb-4">
              <CreditCard className="w-8 h-8 text-neutral-400" />
            </div>
            <h3 className="text-lg font-medium text-neutral-900 mb-1">لا يوجد اشتراك نشط</h3>
            <p className="text-neutral-500 text-sm max-w-md">
              ليس لديك أي اشتراكات مفعلة حالياً. يمكنك ترقية حسابك للحصول على ميزات إضافية.
            </p>
          </div>
        ) : (
          <div className="p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-xl font-bold text-neutral-900 mb-2">حالة الاشتراك</h2>
                <div className="text-sm text-neutral-600 max-w-2xl">
                  اشتراكك الحالي يمنحك الوصول لخدمات المنصة حسب باقتك المختارة.
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                data.subscription.status === 'ACTIVE' 
                  ? 'bg-green-50 text-green-700' 
                  : 'bg-amber-50 text-amber-700'
              }`}>
                {data.subscription.status}
              </span>
            </div>
            
            <div className="mt-8 border-t border-neutral-100 pt-6">
              <h3 className="text-sm font-semibold text-neutral-900 mb-4">فترة الاشتراك</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-neutral-500 mb-1">تاريخ البدء</div>
                  <div className="text-sm font-medium text-neutral-900">
                    {new Date(data.subscription.currentPeriodStart).toLocaleDateString('ar-SA')}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-neutral-500 mb-1">تاريخ التجديد/الانتهاء</div>
                  <div className="text-sm font-medium text-neutral-900">
                    {new Date(data.subscription.currentPeriodEnd).toLocaleDateString('ar-SA')}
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
