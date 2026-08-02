import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowRight, CheckCircle2 } from "lucide-react"

// Simulated static data boundary (does not query tenant DB)
const CASE_STUDIES_DATA: Record<string, { title: string; client: string; challenge: string; solution: string; results: string[] }> = {
  "local-coffee-roasters": {
    title: "تطوير الهوية الرقمية لمحمصة محلية",
    client: "محمصة البن المحلي (نموذج)",
    challenge: "كان العميل يواجه صعوبة كبيرة في استقبال طلبات الجملة والتجزئة عبر رسائل الواتساب، مما أدى إلى ضياع بعض الطلبات وتأخر في الرد.",
    solution: "تصميم موقع إلكتروني مبسط بواجهة مخصصة تتيح للعملاء استعراض المنتجات والطلب مباشرة، بالإضافة لهوية بصرية موحدة عبر الانستجرام.",
    results: [
      "تقليل الوقت المستغرق في الرد على العملاء بنسبة 60%.",
      "ارتفاع المبيعات الشهرية لسهولة التصفح والطلب.",
      "هوية بصرية احترافية زادت من ثقة العملاء."
    ]
  },
  "legal-consultancy-firm": {
    title: "أتمتة حجوزات الاستشارات القانونية",
    client: "مكتب استشارات قانونية (نموذج)",
    challenge: "صعوبة في جدولة المواعيد وتداخل الحجوزات، مع عدم وجود واجهة احترافية تعرض خبرات فريق العمل والتخصصات الدقيقة.",
    solution: "بناء منصة حجز مواعيد متكاملة تعرض الملفات الشخصية للمحامين وتسمح للعملاء بحجز المواعيد حسب التوفر المحدث تلقائياً.",
    results: [
      "اختفاء مشكلة تداخل المواعيد تماماً.",
      "توفير وقت السكرتارية في التنسيق والمتابعة.",
      "زيادة الحجوزات بنسبة 35% عبر الموقع."
    ]
  }
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const data = CASE_STUDIES_DATA[params.slug]
  if (!data) return { title: "دراسة حالة غير موجودة" }
  return {
    title: `${data.title} | دراسات الحالة ZOOMA`,
    description: data.challenge,
  }
}

export default function CaseStudyDetail({ params }: { params: { slug: string } }) {
  const data = CASE_STUDIES_DATA[params.slug]

  if (!data) {
    notFound()
  }

  return (
    <div className="container mx-auto px-4 max-w-4xl py-16 lg:py-24">
      <Link href="/case-studies" className="inline-flex items-center gap-2 text-secondary hover:text-brand transition-colors mb-12 focus-ring rounded-sm">
        <ArrowRight className="h-4 w-4" /> العودة إلى دراسات الحالة
      </Link>

      <div className="mb-16">
        <span className="inline-block px-3 py-1 bg-surface-muted text-secondary text-sm font-semibold rounded-full mb-6">
          العميل: {data.client}
        </span>
        <h1 className="text-4xl lg:text-5xl font-bold text-primary leading-tight mb-8">
          {data.title}
        </h1>
      </div>

      <div className="prose prose-slate prose-lg max-w-none text-secondary">
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-primary mb-4">التحدي</h2>
          <p>{data.challenge}</p>
        </section>

        <section className="mb-12 p-8 bg-brand-subtle rounded-2xl border border-brand-soft">
          <h2 className="text-2xl font-bold text-brand mb-4">الحل (نهج زوما)</h2>
          <p className="text-primary">{data.solution}</p>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-primary mb-6">النتائج</h2>
          <ul className="space-y-4 list-none p-0">
            {data.results.map((res: string, i: number) => (
              <li key={i} className="flex items-start gap-3 p-0 m-0">
                <CheckCircle2 className="h-6 w-6 text-success shrink-0 mt-0.5" />
                <span>{res}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
