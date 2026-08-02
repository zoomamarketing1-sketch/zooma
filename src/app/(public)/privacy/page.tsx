import { AlertCircle } from "lucide-react"

export const metadata = {
  title: "سياسة الخصوصية | ZOOMA",
  description: "سياسة الخصوصية لمنصة زوما.",
}

export default function PrivacyPage() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <div className="mb-12 border-b border-border-subtle pb-8">
        <h1 className="text-4xl font-bold text-primary mb-4">سياسة الخصوصية</h1>
        <p className="text-secondary">آخر تحديث: [تاريخ التحديث]</p>
      </div>

      <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-lg flex gap-3 mb-12">
        <AlertCircle className="w-6 h-6 shrink-0 mt-0.5" />
        <div>
          <strong className="block mb-1">مراجعة قانونية مطلوبة (Review Required)</strong>
          <p className="text-sm">هذا النص هو نموذج تجريبي يحدد الهيكلة العامة لسياسة الخصوصية. يجب مراجعته واعتماده من مستشار قانوني قبل الإطلاق الفعلي.</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Table of Contents */}
        <aside className="lg:w-1/4">
          <div className="sticky top-24 bg-surface-muted p-6 rounded-xl border border-border-subtle">
            <h3 className="font-bold text-primary mb-4">المحتويات</h3>
            <ul className="space-y-3 text-sm text-secondary">
              <li><a href="#intro" className="hover:text-brand transition-colors">1. مقدمة</a></li>
              <li><a href="#data-collection" className="hover:text-brand transition-colors">2. البيانات التي نجمعها</a></li>
              <li><a href="#data-usage" className="hover:text-brand transition-colors">3. كيف نستخدم بياناتك</a></li>
              <li><a href="#data-sharing" className="hover:text-brand transition-colors">4. مشاركة البيانات</a></li>
              <li><a href="#contact" className="hover:text-brand transition-colors">5. تواصل معنا</a></li>
            </ul>
          </div>
        </aside>

        {/* Content */}
        <div className="lg:w-3/4 prose prose-slate prose-lg max-w-none text-secondary">
          
          <section id="intro" className="scroll-mt-24 mb-12">
            <h2 className="text-2xl font-bold text-primary mb-4">1. مقدمة</h2>
            <p>
              نحن في زوما (&quot;نحن&quot;، &quot;الشركة&quot;) نلتزم بحماية خصوصيتك وبياناتك الشخصية. توضح هذه السياسة كيف نقوم بجمع واستخدام وحماية معلوماتك عند استخدامك لمنصتنا أو خدماتنا.
            </p>
          </section>

          <section id="data-collection" className="scroll-mt-24 mb-12">
            <h2 className="text-2xl font-bold text-primary mb-4">2. البيانات التي نجمعها</h2>
            <p>قد نقوم بجمع الأنواع التالية من المعلومات:</p>
            <ul>
              <li><strong>معلومات الاتصال:</strong> مثل الاسم، البريد الإلكتروني، ورقم الجوال.</li>
              <li><strong>معلومات المشروع:</strong> البيانات التي تشاركها معنا لبناء وتطوير موقعك الإلكتروني.</li>
              <li><strong>البيانات التقنية:</strong> مثل عنوان IP، نوع المتصفح، وسجل التصفح داخل المنصة.</li>
            </ul>
          </section>

          <section id="data-usage" className="scroll-mt-24 mb-12">
            <h2 className="text-2xl font-bold text-primary mb-4">3. كيف نستخدم بياناتك</h2>
            <p>نستخدم البيانات التي نجمعها للأغراض التالية:</p>
            <ul>
              <li>تقديم خدماتنا وتحسينها.</li>
              <li>التواصل معك بخصوص مشروعك، الدعم الفني، أو التحديثات.</li>
              <li>ضمان أمان المنصة ومنع الاحتيال.</li>
            </ul>
          </section>

          <section id="data-sharing" className="scroll-mt-24 mb-12">
            <h2 className="text-2xl font-bold text-primary mb-4">4. مشاركة البيانات</h2>
            <p>
              نحن لا نقوم ببيع أو تأجير بياناتك لأطراف ثالثة. قد نشارك معلوماتك فقط مع مزودي الخدمات الموثوقين (مثل خدمات الاستضافة) بالقدر اللازم لتقديم خدماتنا.
            </p>
          </section>

          <section id="contact" className="scroll-mt-24 mb-12">
            <h2 className="text-2xl font-bold text-primary mb-4">5. تواصل معنا</h2>
            <p>إذا كان لديك أي أسئلة حول سياسة الخصوصية، يمكنك التواصل معنا عبر:</p>
            <ul>
              <li>البريد الإلكتروني: <a href="mailto:hello@zooma.local" dir="ltr" className="text-brand inline-block ml-1">hello@zooma.local</a></li>
              <li>العنوان: [مكان الإدارة المعتمد]</li>
            </ul>
          </section>

        </div>
      </div>
    </div>
  )
}
