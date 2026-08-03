import Image from "next/image"
import Link from "next/link"
import { ExternalLink, Palette, Globe } from "lucide-react"

export const metadata = {
  title: "أعمالنا | ZOOMA",
  description: "اطلع على نماذج مواقع وتصاميم عملائنا المنفذة بواسطة زوما.",
}

const WEBSITES = [
  {
    id: 1,
    title: "مقهى الأصيل",
    category: "المطاعم والمقاهي",
    type: "موقع تعريفي + منيو إلكتروني",
    description: "واجهة رقمية جذابة تعرض قائمة المقهى وأوقات العمل بوضوح — لتقليل استفسارات الواتساب وزيادة التواصل.",
    image: "/portfolio/cafe-website.jpg",
    isConcept: true,
  },
  {
    id: 2,
    title: "عيادة الابتسامة",
    category: "الخدمات الطبية",
    type: "موقع تعريفي + حجز مواعيد",
    description: "واجهة احترافية تُبرز خدمات العيادة وأطباءها مع نموذج حجز مواعيد سهل الاستخدام.",
    image: "/portfolio/clinic-website.jpg",
    isConcept: true,
  },
]

const DESIGNS = [
  {
    id: 3,
    title: "أناقة — هوية بصرية وتصاميم",
    category: "الأزياء والموضة",
    type: "تصاميم سوشيال ميديا + هوية بصرية",
    description: "مجموعة تصاميم إنستقرام راقية لعلامة أزياء عربية — بطابع فاخر يجمع اللون البنفسجي والذهبي.",
    image: "/portfolio/fashion-social.jpg",
    isConcept: true,
  },
]

function ConceptBadge() {
  return (
    <div className="absolute top-3 right-3 px-3 py-1 bg-white/90 backdrop-blur-sm border border-slate-200 text-xs font-semibold rounded-full shadow-sm text-slate-500">
      نموذج تجريبي
    </div>
  )
}

export default function WorkPage() {
  return (
    <div className="bg-page min-h-screen">
      {/* Hero */}
      <div className="border-b border-border-subtle bg-surface">
        <div className="container mx-auto px-4 max-w-6xl py-16 lg:py-20 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand/10 text-brand text-sm font-medium mb-6">
            <Palette className="w-4 h-4" />
            أعمالنا
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold text-primary mb-4">
            تصاميم ومواقع نفتخر بها
          </h1>
          <p className="text-secondary text-lg max-w-2xl mx-auto">
            نماذج لمواقع وتصاميم نفذناها لمشاريع متنوعة — كل عمل يعكس فهمنا لاحتياجات العميل وهويته البصرية.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-6xl py-16">

        {/* Websites Section */}
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-8">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-100 text-blue-600">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-primary">مواقع إلكترونية</h2>
              <p className="text-sm text-secondary">واجهات رقمية احترافية لمختلف القطاعات</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {WEBSITES.map((project) => (
              <div key={project.id} className="group bg-surface border border-border-subtle rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300">
                <div className="relative h-56 overflow-hidden bg-slate-100">
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <ConceptBadge />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                <div className="p-6">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <span className="text-xs font-semibold text-brand uppercase tracking-wide">{project.category}</span>
                      <h3 className="text-xl font-bold text-primary mt-1">{project.title}</h3>
                    </div>
                    <button disabled className="text-slate-300 cursor-not-allowed mt-1">
                      <ExternalLink className="h-5 w-5" />
                    </button>
                  </div>
                  <span className="inline-block px-2.5 py-1 bg-blue-50 text-blue-700 text-xs rounded-lg mb-3 font-medium">
                    {project.type}
                  </span>
                  <p className="text-secondary text-sm leading-relaxed">{project.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Designs Section */}
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-8">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-purple-100 text-purple-600">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-primary">تصاميم إبداعية</h2>
              <p className="text-sm text-secondary">هوية بصرية وتصاميم سوشيال ميديا</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {DESIGNS.map((project) => (
              <div key={project.id} className="group bg-surface border border-border-subtle rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 md:col-span-2 lg:col-span-1">
                <div className="relative h-64 overflow-hidden bg-slate-100">
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <ConceptBadge />
                </div>
                <div className="p-6">
                  <span className="text-xs font-semibold text-purple-600 uppercase tracking-wide">{project.category}</span>
                  <h3 className="text-xl font-bold text-primary mt-1 mb-2">{project.title}</h3>
                  <span className="inline-block px-2.5 py-1 bg-purple-50 text-purple-700 text-xs rounded-lg mb-3 font-medium">
                    {project.type}
                  </span>
                  <p className="text-secondary text-sm leading-relaxed">{project.description}</p>
                </div>
              </div>
            ))}

            {/* CTA Card */}
            <div className="bg-gradient-to-br from-brand to-blue-600 rounded-2xl p-6 flex flex-col justify-between text-white min-h-48">
              <div>
                <h3 className="text-xl font-bold mb-2">مشروعك القادم؟</h3>
                <p className="text-white/80 text-sm leading-relaxed">
                  نحن نبني تجارب رقمية مميزة تعكس هوية مشروعك وتجذب عملاءك.
                </p>
              </div>
              <Link
                href="/book"
                className="mt-6 inline-flex items-center justify-center px-4 py-2 bg-white text-brand font-semibold rounded-xl text-sm hover:bg-white/90 transition-colors w-fit"
              >
                احجز استشارة مجانية
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom note */}
        <div className="text-center py-8 border-t border-border-subtle">
          <p className="text-sm text-secondary">
            📌 الأعمال المعروضة نماذج تجريبية. سيتم إضافة أعمال حقيقية قريباً.
          </p>
        </div>
      </div>
    </div>
  )
}
