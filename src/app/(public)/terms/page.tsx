import { AlertCircle } from "lucide-react"

export const metadata = {
  title: "الشروط والأحكام | ZOOMA",
  description: "الشروط والأحكام لاستخدام خدمات زوما.",
}

export default function TermsPage() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <div className="mb-12 border-b border-border-subtle pb-8">
        <h1 className="text-4xl font-bold text-primary mb-4">الشروط والأحكام</h1>
        <p className="text-secondary">آخر تحديث: [تاريخ التحديث]</p>
      </div>

      <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-lg flex gap-3 mb-12">
        <AlertCircle className="w-6 h-6 shrink-0 mt-0.5" />
        <div>
          <strong className="block mb-1">مراجعة قانونية مطلوبة (Review Required)</strong>
          <p className="text-sm">هذا النص هو نموذج تجريبي يحدد الهيكلة العامة للشروط والأحكام. يجب مراجعته واعتماده من مستشار قانوني قبل الإطلاق الفعلي.</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-12">
        <aside className="lg:w-1/4">
          <div className="sticky top-24 bg-surface-muted p-6 rounded-xl border border-border-subtle">
            <h3 className="font-bold text-primary mb-4">المحتويات</h3>
            <ul className="space-y-3 text-sm text-secondary">
              <li><a href="#intro" className="hover:text-brand transition-colors">1. القبول بالشروط</a></li>
              <li><a href="#services" className="hover:text-brand transition-colors">2. الخدمات والباقات</a></li>
              <li><a href="#commitment" className="hover:text-brand transition-colors">3. الالتزام المبدئي والإلغاء</a></li>
              <li><a href="#responsibilities" className="hover:text-brand transition-colors">4. مسؤوليات العميل</a></li>
            </ul>
          </div>
        </aside>

        <div className="lg:w-3/4 prose prose-slate prose-lg max-w-none text-secondary">
          
          <section id="intro" className="scroll-mt-24 mb-12">
            <h2 className="text-2xl font-bold text-primary mb-4">1. القبول بالشروط</h2>
            <p>
              باستخدامك لخدمات منصة زوما، أو باشتراكك في إحدى باقاتنا، فإنك توافق على الالتزام بكافة الشروط والأحكام الموضحة في هذه الصفحة. إذا كنت لا توافق على أي من هذه الشروط، يرجى عدم استخدام خدماتنا.
            </p>
          </section>

          <section id="services" className="scroll-mt-24 mb-12">
            <h2 className="text-2xl font-bold text-primary mb-4">2. الخدمات والباقات</h2>
            <p>
              نحن نقدم خدمات تطوير المواقع، التصميم المستمر، والدعم الفني عبر باقات اشتراك شهرية مثل &quot;باقة الانطلاق&quot;. يحق لنا تعديل محتوى الباقات أو أسعارها للعملاء الجدد، ونلتزم بإشعار العملاء الحاليين قبل أي تعديل على اشتراكاتهم بمدة لا تقل عن 30 يوماً.
            </p>
          </section>

          <section id="commitment" className="scroll-mt-24 mb-12">
            <h2 className="text-2xl font-bold text-primary mb-4">3. الالتزام المبدئي والإلغاء</h2>
            <p>
              <strong>الالتزام المبدئي:</strong> تتطلب باقة الانطلاق التزاماً مبدئياً بمدة [4 أشهر]. يغطي هذا الالتزام التكاليف التأسيسية لبناء الموقع الإلكتروني وتجهيز الهوية.
            </p>
            <p>
              <strong>الإلغاء:</strong> بعد انتهاء فترة الالتزام المبدئي، يمكن للعميل إلغاء الاشتراك في أي وقت عن طريق إشعارنا قبل [30 يوماً] من موعد التجديد القادم.
            </p>
          </section>

          <section id="responsibilities" className="scroll-mt-24 mb-12">
            <h2 className="text-2xl font-bold text-primary mb-4">4. مسؤوليات العميل</h2>
            <p>
              يلتزم العميل بتزويدنا بالمحتوى الأساسي المطلوب (مثل النصوص، صور المنتجات، وشعارات العلامة التجارية إن وجدت) في الوقت المحدد لضمان تسليم الخدمات في مواعيدها المقررة.
            </p>
          </section>

        </div>
      </div>
    </div>
  )
}
