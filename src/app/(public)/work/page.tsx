import { Card, CardContent } from "@/components/ui/card"
import { ExternalLink } from "lucide-react"

export const metadata = {
  title: "أعمالنا | ZOOMA",
  description: "اطلع على بعض واجهات ومشاريع عملائنا المنفذة بواسطة زوما.",
}

// Concept placeholder data
const PORTFOLIO = [
  {
    id: 1,
    title: "مقهى ومحمصة محلية",
    category: "المطاعم والمقاهي",
    type: "موقع تعريفي + منيو إلكتروني",
    description: "تأسيس واجهة رقمية جذابة تعرض قائمة المقهى وأوقات العمل بوضوح لتقليل استفسارات الواتساب.",
    isConcept: true
  },
  {
    id: 2,
    title: "مكتب استشارات قانونية",
    category: "الخدمات المهنية",
    type: "موقع تعريفي للخدمات",
    description: "بناء واجهة رسمية واحترافية تسهل على العملاء طلب الاستشارات ومعرفة التخصصات القانونية للمكتب.",
    isConcept: true
  },
  {
    id: 3,
    title: "متجر أزياء محلي",
    category: "التجزئة",
    type: "كتالوج إلكتروني",
    description: "نقل عرض المنتجات من انستجرام فقط إلى كتالوج منظم يسهل عملية تصفح واختيار القطع قبل الطلب.",
    isConcept: true
  },
  {
    id: 4,
    title: "عيادة أسنان",
    category: "الخدمات الطبية",
    type: "موقع تعريفي",
    description: "إبراز خدمات العيادة وأطبائها بشكل مريح للمريض مع إمكانية الوصول السريع لموقع العيادة الجغرافي.",
    isConcept: true
  }
]

export default function WorkPage() {
  return (
    <div className="container mx-auto px-4 max-w-7xl py-16 lg:py-24">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <h1 className="text-4xl font-bold text-primary mb-4">أعمالنا</h1>
        <p className="text-secondary text-lg">نماذج للواجهات الرقمية التي نصممها لتنظيم وعرض الخدمات للمشاريع المختلفة.</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-8">
        {PORTFOLIO.map((project) => (
          <Card key={project.id} className="overflow-hidden flex flex-col group">
            {/* Visual representation placeholder */}
            <div className="h-64 bg-surface-muted border-b border-border-subtle relative flex items-center justify-center overflow-hidden">
              <div className="w-full h-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 p-8 text-center group-hover:scale-105 transition-transform duration-500">
                <span className="font-medium text-lg opacity-50">معاينة واجهة المشروع (نموذج)</span>
              </div>
              {project.isConcept && (
                <div className="absolute top-4 left-4 px-3 py-1 bg-white dark:bg-slate-900 border border-border-subtle text-xs font-semibold rounded-full shadow-sm text-secondary">
                  نموذج تجريبي (Concept)
                </div>
              )}
            </div>
            
            <CardContent className="p-6">
              <div className="text-sm font-medium text-brand mb-2">{project.category}</div>
              <h2 className="text-2xl font-bold text-primary mb-2 flex justify-between items-start">
                {project.title}
                {/* Disabled link since it's a concept */}
                <button disabled className="text-secondary opacity-50 cursor-not-allowed">
                  <ExternalLink className="h-5 w-5" />
                </button>
              </h2>
              <div className="inline-block px-2 py-1 bg-surface-muted text-secondary text-xs rounded mb-4">
                {project.type}
              </div>
              <p className="text-secondary text-sm leading-relaxed">
                {project.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {/* CMS Future boundary warning */}
      <div className="mt-16 text-center text-sm text-muted">
        <p>ملاحظة: سيتم دمج الأعمال بمنصة إدارة المحتوى (CMS) قريباً لعرض النتائج الحية والأرقام الحقيقية.</p>
      </div>
    </div>
  )
}
