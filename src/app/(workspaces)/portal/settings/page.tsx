import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { Settings } from "lucide-react"

export default async function PortalSettingsPage() {
  const { tenant } = await requireClientPortalContext()

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">الإعدادات</h1>
          <p className="text-sm text-neutral-500 mt-1">
            إعدادات حساب العميل والمنظمة الخاصة بك
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
        <h2 className="text-lg font-semibold text-neutral-900 mb-4">معلومات الحساب</h2>
        <div className="space-y-4">
          <div>
            <div className="text-sm text-neutral-500 mb-1">معرف المنظمة</div>
            <div className="font-mono text-sm">{tenant.id}</div>
          </div>
          <div>
            <div className="text-sm text-neutral-500 mb-1">اسم المنظمة</div>
            <div className="font-medium text-neutral-900">{tenant.name}</div>
          </div>
          
          <div className="pt-4 mt-4 border-t border-neutral-100">
            <p className="text-sm text-neutral-500 flex items-center gap-2">
              <Settings className="w-4 h-4" />
              المزيد من خيارات الإعدادات ستتوفر قريباً للعملاء.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
