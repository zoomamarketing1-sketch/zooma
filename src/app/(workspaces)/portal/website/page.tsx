import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { PortalService } from "@/modules/portal/application/portal-service"
import { Globe } from "lucide-react"

export default async function PortalWebsitePage() {
  const { tenant } = await requireClientPortalContext()
  const data = await PortalService.getPortalDashboardData(tenant.id)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">الموقع الإلكتروني</h1>
          <p className="text-sm text-neutral-500 mt-1">
            حالة وإعدادات موقعك الإلكتروني
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
        {!data.website ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="p-4 bg-neutral-100 rounded-full mb-4">
              <Globe className="w-8 h-8 text-neutral-400" />
            </div>
            <h3 className="text-lg font-medium text-neutral-900 mb-1">لا يوجد موقع مرتبط</h3>
            <p className="text-neutral-500 text-sm max-w-md">
              لم يتم ربط أي موقع إلكتروني بحسابك.
            </p>
          </div>
        ) : (
          <div className="p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-xl font-bold text-neutral-900 mb-2 flex items-center gap-2">
                  <Globe className="w-5 h-5 text-blue-600" />
                  {data.website.domain || 'لم يتم تعيين النطاق بعد'}
                </h2>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                data.website.status === 'LIVE' 
                  ? 'bg-green-50 text-green-700' 
                  : 'bg-amber-50 text-amber-700'
              }`}>
                {data.website.status}
              </span>
            </div>
            
            <div className="mt-8 border-t border-neutral-100 pt-6">
              <h3 className="text-sm font-semibold text-neutral-900 mb-4">تفاصيل الموقع</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-neutral-500 mb-1">تاريخ الإنشاء</div>
                  <div className="text-sm font-medium text-neutral-900">
                    {new Date(data.website.createdAt).toLocaleDateString('ar-SA')}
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
