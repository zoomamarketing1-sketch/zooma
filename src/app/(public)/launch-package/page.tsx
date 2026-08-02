import { Button } from "@/components/ui/button"
import { CheckCircle2, XCircle } from "lucide-react"
import Link from "next/link"


export const metadata = {
  title: "باقة الانطلاق | ZOOMA",
  description: "كل ما تحتاجه لبدء وتطوير مشروعك الرقمي بسعر شهري بسيط. 30$ شهرياً مع التزام 4 أشهر.",
}

export default function LaunchPackagePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Header */}
      <section className="bg-brand text-white py-16 lg:py-24">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h1 className="text-4xl lg:text-5xl font-bold mb-6">باقة الانطلاق</h1>
          <p className="text-xl text-brand-soft mb-8 leading-relaxed">
            الباقة المتكاملة المصممة خصيصاً لتلبية احتياجات أصحاب المشاريع الصغيرة والناشئة، بدون رسوم تأسيس مفاجئة وبشفافية تامة.
          </p>
          <div className="inline-flex flex-col md:flex-row items-center gap-4 bg-white/10 rounded-2xl p-6 backdrop-blur-sm border border-white/20">
            <div className="text-center md:text-start md:border-l border-white/20 md:pl-6">
              <span className="block text-sm text-brand-soft mb-1">الاستثمار الشهري</span>
              <span className="text-4xl font-bold">$30</span>
            </div>
            <div className="text-center md:text-start md:pr-6">
              <span className="block text-sm text-brand-soft mb-1">فترة الالتزام المبدئي</span>
              <span className="text-2xl font-bold">4 أشهر</span>
            </div>
          </div>
        </div>
      </section>

      {/* Details */}
      <section className="py-16 bg-page">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid md:grid-cols-2 gap-12">
            
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-border-subtle">
              <h2 className="text-2xl font-bold text-primary mb-6 flex items-center gap-3">
                <CheckCircle2 className="text-success h-6 w-6" /> ماذا تشمل الباقة؟
              </h2>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand mt-2 shrink-0" />
                  <p className="text-secondary"><strong className="text-primary">موقع إلكتروني مخصص:</strong> واجهة متجاوبة مع كافة الأجهزة مع تصميم يتناسب مع هويتك.</p>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand mt-2 shrink-0" />
                  <p className="text-secondary"><strong className="text-primary">4 تصميمات شهرية:</strong> تصاميم احترافية مخصصة لمنصات التواصل الاجتماعي الخاصة بك.</p>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand mt-2 shrink-0" />
                  <p className="text-secondary"><strong className="text-primary">مساعدة في المحتوى:</strong> كتابة وتجهيز المحتوى الأساسي للموقع عند الانطلاق.</p>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand mt-2 shrink-0" />
                  <p className="text-secondary"><strong className="text-primary">استضافة وحماية:</strong> استضافة سحابية سريعة مع شهادة حماية SSL.</p>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand mt-2 shrink-0" />
                  <p className="text-secondary"><strong className="text-primary">بوابة عملاء خاصة:</strong> لوحة تحكم بسيطة لرفع الطلبات ومتابعة التحديثات.</p>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand mt-2 shrink-0" />
                  <p className="text-secondary"><strong className="text-primary">دعم تقني مستمر:</strong> حل أي مشكلة فنية تطرأ على الموقع لضمان استمراريته.</p>
                </li>
              </ul>
            </div>

            <div className="bg-surface-muted rounded-2xl p-8 border border-border-subtle">
              <h2 className="text-2xl font-bold text-primary mb-6 flex items-center gap-3">
                <XCircle className="text-error h-6 w-6" /> ماذا لا تشمل الباقة؟
              </h2>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-secondary mt-2 shrink-0" />
                  <p className="text-secondary"><strong className="text-primary">إدارة الحملات الإعلانية المموّلة:</strong> (متاح كخدمة إضافية)</p>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-secondary mt-2 shrink-0" />
                  <p className="text-secondary"><strong className="text-primary">تحسين محركات البحث المتقدم (SEO):</strong> (متاح كخدمة إضافية)</p>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-secondary mt-2 shrink-0" />
                  <p className="text-secondary"><strong className="text-primary">كتابة محتوى مستمر للمدونات:</strong> (يتم الاعتماد عليك لتزويدنا بالمقالات)</p>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-secondary mt-2 shrink-0" />
                  <p className="text-secondary"><strong className="text-primary">تصوير المنتجات أو الفيديو:</strong> التصوير يقع على عاتق العميل أو يمكننا استخدام مكتبات الصور.</p>
                </li>
              </ul>
            </div>

          </div>
        </div>
      </section>

      {/* Ideal Customer */}
      <section className="py-16 bg-white border-t border-border-subtle">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h2 className="text-3xl font-bold text-primary mb-6">هل هذه الباقة مناسبة لك؟</h2>
          <p className="text-lg text-secondary mb-12">صممنا هذه الباقة لتكون الحل الأمثل لمن يريد التركيز على تقديم خدماته وترك الجانب التقني والمرئي للمختصين.</p>
          
          <div className="grid sm:grid-cols-2 gap-6 text-start">
            <div className="p-6 bg-brand-subtle rounded-xl border border-brand-soft">
              <h3 className="font-bold text-brand mb-2">ممتازة لك إذا كنت:</h3>
              <ul className="text-sm text-secondary space-y-2">
                <li>- صاحب مشروع جديد وتبحث عن انطلاقة احترافية.</li>
                <li>- تعتمد حالياً على الواتساب فقط وتريد تنظيم عملك.</li>
                <li>- تبحث عن شريك يعتني بوجودك الرقمي باستمرار.</li>
              </ul>
            </div>
            <div className="p-6 bg-surface-muted rounded-xl border border-border-subtle">
              <h3 className="font-bold text-primary mb-2">غير مناسبة لك إذا كنت:</h3>
              <ul className="text-sm text-secondary space-y-2">
                <li>- تبحث عن تطبيق موبايل متكامل (App).</li>
                <li>- متجراً ضخماً بآلاف المنتجات المعقدة.</li>
                <li>- تبحث عن مبرمج للعمل المستقل لمرة واحدة فقط.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="py-16 bg-page border-t border-border-subtle text-center">
        <div className="container mx-auto px-4 max-w-2xl">
          <h2 className="text-3xl font-bold text-primary mb-6">مستعد للبدء؟</h2>
          <p className="text-secondary mb-8">عملية الانضمام تبدأ بمكالمة تعارف مجانية نفهم فيها احتياجات مشروعك.</p>
          <Button size="lg" asChild>
            <Link href="/book">طلب الانضمام للباقة</Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
