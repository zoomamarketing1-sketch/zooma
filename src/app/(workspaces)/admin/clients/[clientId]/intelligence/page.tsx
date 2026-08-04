import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { IntelligenceService } from "@/modules/client-intelligence/application/intelligence-service"
import { notFound } from "next/navigation"

export default async function ClientIntelligenceDetailPage({ params }: { params: { clientId: string } }) {
  await requireAdminContext({ permission: 'admin.dashboard.read' })

  const service = new IntelligenceService()
  const intelligence = await service.getAdminIntelligence(params.clientId)

  if (!intelligence) {
    return (
      <div className="p-8 text-center text-slate-400">
        لم يتم توليد تقرير ذكاء لهذا العميل حتى الآن.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold tracking-tight text-white">تفاصيل الذكاء للعميل</h1>
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
          intelligence.healthBand === 'CRITICAL' ? 'bg-red-500/10 text-red-400' :
          intelligence.healthBand === 'AT_RISK' ? 'bg-orange-500/10 text-orange-400' :
          intelligence.healthBand === 'HEALTHY' ? 'bg-green-500/10 text-green-400' :
          'bg-slate-500/10 text-slate-400'
        }`}>
          {intelligence.healthBand}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900 shadow rounded-lg border border-slate-800 p-6">
          <h2 className="text-lg font-medium text-white mb-4">المقاييس (Scores)</h2>
          <dl className="space-y-4">
            <div className="flex justify-between">
              <dt className="text-sm text-slate-400">مؤشر التفاعل</dt>
              <dd className="text-sm font-medium text-white">{intelligence.engagementScore} / 100</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-sm text-slate-400">مؤشر الإنجاز</dt>
              <dd className="text-sm font-medium text-white">{intelligence.deliveryScore} / 100</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-sm text-slate-400">تاريخ التقرير</dt>
              <dd className="text-sm font-medium text-white">{new Date(intelligence.snapshotDate).toLocaleDateString('ar-SA')}</dd>
            </div>
          </dl>
        </div>

        <div className="bg-slate-900 shadow rounded-lg border border-slate-800 p-6">
          <h2 className="text-lg font-medium text-white mb-4">التفسيرات الداخلية (Internal Explanations)</h2>
          <ul className="space-y-3">
            {intelligence.internalExplanations.map((exp, i) => (
              <li key={i} className="text-sm text-slate-300 bg-slate-950 p-3 rounded border border-slate-800">
                <div className="font-semibold text-white mb-1">{exp.key}</div>
                <div>السبب: {exp.adminExplanation}</div>
                {exp.clientSafeExplanation && (
                  <div className="mt-2 text-slate-500 text-xs border-t border-slate-800 pt-2">
                    الرسالة للعميل: {exp.clientSafeExplanation}
                  </div>
                )}
              </li>
            ))}
            {intelligence.internalExplanations.length === 0 && (
              <li className="text-sm text-slate-500">لا توجد ملاحظات</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  )
}
