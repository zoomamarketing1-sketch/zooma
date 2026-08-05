import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { FileText } from "lucide-react"

export default async function PortalContentPage() {
  await requireClientPortalContext()

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">المحتوى</h1>
          <p className="text-sm text-neutral-500 mt-1">
            مستودع المحتوى والملفات المعتمدة
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
        <div className="p-12 text-center flex flex-col items-center">
          <div className="p-4 bg-neutral-100 rounded-full mb-4">
            <FileText className="w-8 h-8 text-neutral-400" />
          </div>
          <h3 className="text-lg font-medium text-neutral-900 mb-1">مستودع المحتوى</h3>
          <p className="text-neutral-500 text-sm max-w-md">
            هنا سيتم إدراج جميع النصوص والملفات والصور التي يتم إنشاؤها واعتمادها ضمن مشاريعك لتسهيل الوصول إليها.
          </p>
        </div>
      </div>
    </div>
  )
}
