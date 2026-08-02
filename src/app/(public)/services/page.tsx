import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Code, PenTool, Wrench, BarChart, Smartphone, Globe } from "lucide-react"
import Link from "next/link"

export const metadata = {
  title: "خدماتنا | ZOOMA",
  description: "خدمات متكاملة لتطوير وبناء موقعك وهويتك الرقمية.",
}

export default function ServicesPage() {
  const services = [
    {
      id: "web-dev",
      title: "تصميم وتطوير المواقع",
      description: "بناء واجهات حديثة وسريعة ومتجاوبة تماماً مع الجوال والأجهزة الذكية.",
      icon: <Code className="h-6 w-6 text-brand" />,
      features: ["مواقع تعريفية", "واجهات متاجر مصغرة", "صفحات هبوط (Landing Pages)"],
      isIncluded: true,
    },
    {
      id: "visual-design",
      title: "التصميم البصري",
      description: "تصميم المحتوى المرئي لصفحات التواصل الاجتماعي لضمان هوية متناسقة.",
      icon: <PenTool className="h-6 w-6 text-brand" />,
      features: ["تصميم بوستات", "تصميم ستوريز", "إعلانات بانر"],
      isIncluded: true,
    },
    {
      id: "support",
      title: "الدعم التقني والصيانة",
      description: "نأخذ عنك عبء التحديثات وحل المشكلات الفنية.",
      icon: <Wrench className="h-6 w-6 text-brand" />,
      features: ["تحديثات أمنية", "نسخ احتياطي", "تعديلات برمجية بسيطة"],
      isIncluded: true,
    },
    {
      id: "analytics",
      title: "التقارير وتحليل الأداء",
      description: "قياس نجاح جهودك الرقمية من خلال إحصائيات دقيقة ومبسطة.",
      icon: <BarChart className="h-6 w-6 text-brand" />,
      features: ["إعداد Google Analytics", "تقارير زيارات شهرية"],
      isIncluded: true,
    },
    {
      id: "seo",
      title: "تحسين محركات البحث (SEO)",
      description: "الظهور في النتائج الأولى في جوجل للكلمات المفتاحية لمشروعك.",
      icon: <Globe className="h-6 w-6 text-amber-500" />,
      features: ["تحسين سرعة الموقع", "كتابة محتوى متوافق مع SEO", "بناء روابط"],
      isIncluded: false,
    },
    {
      id: "custom-dev",
      title: "التطوير المخصص",
      description: "برمجة أدوات وأنظمة مخصصة لاحتياجاتك التشغيلية المعقدة.",
      icon: <Smartphone className="h-6 w-6 text-amber-500" />,
      features: ["أنظمة حجوزات معقدة", "لوحات تحكم للإدارة", "تكامل مع أدوات خارجية (API)"],
      isIncluded: false,
    }
  ]

  return (
    <div className="container mx-auto px-4 max-w-7xl py-16 lg:py-24">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <h1 className="text-4xl font-bold text-primary mb-4">خدمات متكاملة لنمو مشروعك</h1>
        <p className="text-secondary text-lg">نجمع لك الجوانب التقنية والمرئية تحت سقف واحد لتتمكن من التركيز على تقديم قيمة مشروعك.</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {services.map((service) => (
          <Card key={service.id} className="flex flex-col h-full">
            <CardHeader>
              <div className="w-12 h-12 bg-brand-subtle rounded-lg flex items-center justify-center mb-4">
                {service.icon}
              </div>
              <CardTitle>{service.title}</CardTitle>
              <CardDescription>{service.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-between">
              <ul className="space-y-2 mb-6 text-sm text-secondary">
                {service.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-border-strong" />
                    {feature}
                  </li>
                ))}
              </ul>
              <div>
                {service.isIncluded ? (
                  <span className="inline-block px-3 py-1 bg-brand-subtle text-brand text-xs font-semibold rounded-full">
                    ضمن باقة الانطلاق
                  </span>
                ) : (
                  <span className="inline-block px-3 py-1 bg-amber-50 text-amber-600 border border-amber-200 text-xs font-semibold rounded-full">
                    خدمة إضافية متقدمة
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-20 p-8 bg-surface-muted rounded-2xl text-center border border-border-subtle">
        <h2 className="text-2xl font-bold text-primary mb-4">تحتاج حلاً مخصصاً؟</h2>
        <p className="text-secondary mb-8 max-w-xl mx-auto">
          سواء كنت تريد الانطلاق من خلال باقتنا الشاملة أو ترغب بتصميم وتنفيذ مشروع برمجي ضخم ومستقل، نحن هنا لخدمتك.
        </p>
        <Button size="lg" asChild>
          <Link href="/book">تواصل معنا للاستشارة</Link>
        </Button>
      </div>
    </div>
  )
}
