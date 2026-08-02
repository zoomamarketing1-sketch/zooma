import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { IntelligenceService } from "@/modules/client-intelligence/application/intelligence-service"

export default async function PortalIntelligencePage() {
  const context = await requireClientPortalContext()
  const service = new IntelligenceService()
  
  const intelligence = await service.getClientIntelligence(context.tenant.id)

  if (!intelligence) {
    return (
      <div className="p-8 text-center text-slate-400 bg-slate-900 rounded-lg border border-slate-800">
        جاري تحليل البيانات وإعداد المؤشرات الخاصة بك...
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold tracking-tight text-white">تحليل التفاعل والأداء</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900 shadow rounded-lg border border-slate-800 p-6 flex flex-col justify-center items-center">
          <div className="text-sm font-medium text-slate-400 mb-2">مؤشر التفاعل</div>
          <div className="text-5xl font-bold text-blue-500">{intelligence.engagementScore}</div>
          <div className="text-xs text-slate-500 mt-2">من 100</div>
        </div>

        <div className="bg-slate-900 shadow rounded-lg border border-slate-800 p-6 flex flex-col justify-center items-center">
          <div className="text-sm font-medium text-slate-400 mb-2">مؤشر الإنجاز</div>
          <div className="text-5xl font-bold text-emerald-500">{intelligence.deliveryScore}</div>
          <div className="text-xs text-slate-500 mt-2">من 100</div>
        </div>
      </div>

      {intelligence.explanations.length > 0 && (
        <div className="bg-slate-900 shadow rounded-lg border border-slate-800 p-6 mt-6">
          <h2 className="text-lg font-medium text-white mb-4">أبرز الملاحظات</h2>
          <ul className="space-y-3">
            {intelligence.explanations.map((exp, i) => (
              <li key={i} className="flex items-start text-sm text-slate-300">
                <span className="text-blue-500 ml-2 mt-0.5">•</span>
                <span>{exp.explanation}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      
      <div className="text-xs text-slate-500 text-left mt-4">
        آخر تحديث: {new Date(intelligence.snapshotDate).toLocaleString('ar-SA')}
      </div>
    </div>
  )
}
