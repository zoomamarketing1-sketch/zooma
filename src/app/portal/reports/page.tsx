import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { BarChart3, LineChart, PieChart, FileDown } from "lucide-react"

export default async function ReportsPage() {
  await requireClientPortalContext()

  const reportTypes = [
    {
      id: 'performance',
      title: 'تقرير الأداء الشهري',
      description: 'ملخص شامل لأداء المشاريع والمحتوى خلال الشهر الماضي.',
      icon: <BarChart3 className="w-6 h-6" />,
      color: 'text-blue-600',
      bg: 'bg-blue-50'
    },
    {
      id: 'audience',
      title: 'تحليل الجمهور المستهدف',
      description: 'نظرة تفصيلية على تفاعل الجمهور مع الحملات والمحتوى.',
      icon: <PieChart className="w-6 h-6" />,
      color: 'text-purple-600',
      bg: 'bg-purple-50'
    },
    {
      id: 'growth',
      title: 'تقرير النمو والوصول',
      description: 'مؤشرات النمو الاستراتيجية ومعدلات الوصول للمنصات المختلفة.',
      icon: <LineChart className="w-6 h-6" />,
      color: 'text-green-600',
      bg: 'bg-green-50'
    }
  ]

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-neutral-900">التقارير</h1>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-8 text-center shadow-sm mb-8">
        <BarChart3 className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
        <h2 className="text-lg font-bold text-neutral-900 mb-2">التقارير قيد التجهيز</h2>
        <div className="text-neutral-500 max-w-md mx-auto">
          نقوم حالياً بجمع وتحليل البيانات الخاصة بحسابك. ستتوفر التقارير التفصيلية هنا قريباً.
        </div>
      </div>

      <h2 className="text-lg font-bold text-neutral-900 mb-4">أنواع التقارير المتوقعة</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reportTypes.map(report => (
          <div key={report.id} className="bg-white border border-neutral-200 rounded-xl p-6 shadow-sm flex flex-col h-full">
            <div className={`w-12 h-12 rounded-lg ${report.bg} ${report.color} flex items-center justify-center mb-4`}>
              {report.icon}
            </div>
            <h3 className="font-bold text-neutral-900 text-lg mb-2">{report.title}</h3>
            <p className="text-neutral-600 text-sm flex-1 mb-6">
              {report.description}
            </p>
            <button className="w-full flex items-center justify-center gap-2 bg-neutral-100 text-neutral-400 py-2.5 rounded-md text-sm font-medium cursor-not-allowed">
              <FileDown className="w-4 h-4" />
              غير متوفر بعد
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
