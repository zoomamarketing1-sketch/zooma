import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { Activity } from "lucide-react"

export default async function PortalUsagePage() {
  await requireClientPortalContext()
  
  // Note: Usage data is typically fetched from a usage service or package assignment.
  // We'll mock a simple view for now.

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">الاستهلاك</h1>
          <p className="text-sm text-neutral-500 mt-1">
            متابعة استهلاكك الشهري من خدمات الباقة
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
        <div className="p-12 text-center flex flex-col items-center">
          <div className="p-4 bg-neutral-100 rounded-full mb-4">
            <Activity className="w-8 h-8 text-neutral-400" />
          </div>
          <h3 className="text-lg font-medium text-neutral-900 mb-1">بيانات الاستهلاك</h3>
          <p className="text-neutral-500 text-sm max-w-md">
            يتم احتساب استهلاك الخدمات والمهام التي تم تنفيذها ضمن باقتك هنا.
          </p>
        </div>
      </div>
    </div>
  )
}
