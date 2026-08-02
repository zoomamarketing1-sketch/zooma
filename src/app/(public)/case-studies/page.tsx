import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export const metadata = {
  title: "دراسات الحالة | ZOOMA",
  description: "اكتشف كيف ساعدنا مشاريع مختلفة على تنظيم عملياتهم الرقمية ونمو مبيعاتهم.",
}

// Concept placeholder data (must not use private tenant data)
const CASE_STUDIES = [
  {
    slug: "local-coffee-roasters",
    title: "تطوير الهوية الرقمية لمحمصة محلية",
    client: "محمصة البن المحلي (نموذج)",
    category: "المطاعم والمقاهي",
    summary: "كيف ساعدنا محمصة قهوة محلية في تحويل فوضى طلبات الواتساب إلى متجر إلكتروني مبسط زاد من مبيعاتهم بنسبة ملحوظة.",
  },
  {
    slug: "legal-consultancy-firm",
    title: "أتمتة حجوزات الاستشارات القانونية",
    client: "مكتب استشارات قانونية (نموذج)",
    category: "الخدمات المهنية",
    summary: "تنظيم جدول الاستشارات وتقليل الأخطاء البشرية من خلال موقع إلكتروني يعرض التخصصات ويتيح الحجز المباشر.",
  }
]

export default function CaseStudiesPage() {
  return (
    <div className="container mx-auto px-4 max-w-7xl py-16 lg:py-24">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <h1 className="text-4xl font-bold text-primary mb-4">دراسات الحالة</h1>
        <p className="text-secondary text-lg">نشاركك قصص نجاح وتحديات مشاريع حقيقية وكيف ساهمنا في تنظيمها رقمياً.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {CASE_STUDIES.map((study) => (
          <Link key={study.slug} href={`/case-studies/${study.slug}`} className="group">
            <Card className="h-full transition-shadow hover:shadow-md border-border-subtle hover:border-brand-soft">
              <div className="h-48 bg-surface-muted border-b border-border-subtle flex items-center justify-center p-6 text-center">
                <span className="text-muted text-sm font-medium">صورة توضيحية لدراسة الحالة</span>
              </div>
              <CardContent className="p-8">
                <div className="text-sm font-medium text-brand mb-3">{study.category}</div>
                <h2 className="text-2xl font-bold text-primary mb-2 group-hover:text-brand transition-colors">
                  {study.title}
                </h2>
                <div className="text-sm text-secondary mb-4 flex items-center gap-2">
                  العميل: {study.client}
                </div>
                <p className="text-secondary leading-relaxed mb-6">
                  {study.summary}
                </p>
                <div className="flex items-center text-brand font-medium text-sm gap-2">
                  اقرأ دراسة الحالة <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
