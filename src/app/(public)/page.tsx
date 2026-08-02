import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { CheckCircle2, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Accordion } from "@/components/ui/accordion"

export const metadata = {
  title: "ZOOMA | شريكك الرقمي لتطوير أعمالك",
  description: "موقع احترافي وتسويق مستمر لمشروعك باشتراك شهري بسيط. ZOOMA تنظم وجودك الرقمي.",
}

export default function HomePage() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-brand-subtle py-20 lg:py-32">
        <div className="container mx-auto px-4 max-w-7xl relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <div className="flex-1 text-center lg:text-start space-y-8">
              <h1 className="text-4xl lg:text-6xl font-bold leading-tight text-primary">
                موقع احترافي وتسويق مستمر لمشروعك باشتراك شهري بسيط
              </h1>
              <p className="text-lg text-secondary max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                في زوما، نمنح أصحاب المشاريع الصغيرة موقعاً إلكترونياً احترافياً، تصميمات تسويقية مستمرة، دعماً تقنياً، وعمليات رقمية منظمة دون تكلفة التأسيس الباهظة.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                <Button size="lg" asChild className="w-full sm:w-auto">
                  <Link href="/book">ابدأ مشروعك</Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="w-full sm:w-auto">
                  <Link href="/work">شاهد أعمالنا</Link>
                </Button>
              </div>
              <p className="text-sm text-muted font-medium">
                باقات تبدأ من 30$ شهرياً • التزام مبدئي 4 أشهر فقط
              </p>
            </div>
            
            <div className="flex-1 w-full max-w-lg lg:max-w-none relative">
              {/* Product composition abstract representation */}
              <div className="relative rounded-2xl bg-white border border-border-subtle shadow-xl overflow-hidden aspect-[4/3] flex flex-col">
                <div className="h-8 border-b border-border-subtle bg-surface-muted flex items-center px-4 gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>
                <div className="flex-1 p-6 flex flex-col gap-4">
                  <div className="h-8 w-1/3 bg-brand-soft rounded-md mb-4 animate-pulse" />
                  <div className="flex gap-4">
                    <div className="flex-1 h-32 bg-surface-muted rounded-md border border-border-subtle" />
                    <div className="flex-1 h-32 bg-surface-muted rounded-md border border-border-subtle" />
                  </div>
                  <div className="h-4 w-2/3 bg-surface-muted rounded-md mt-4" />
                  <div className="h-4 w-1/2 bg-surface-muted rounded-md" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Positioning */}
      <section className="py-16 bg-white border-b border-border-subtle">
        <div className="container mx-auto px-4 max-w-7xl text-center">
          <p className="text-muted font-medium mb-8">زوما هي شريكك المتكامل الذي يجمع بين</p>
          <div className="flex flex-wrap justify-center gap-8 lg:gap-16 text-primary/80 font-semibold text-lg">
            <span>تطوير المواقع</span>
            <span>التصميم البصري</span>
            <span>الدعم التقني</span>
            <span>تنظيم العمليات</span>
          </div>
        </div>
      </section>

      {/* Problem / Solution Section */}
      <section className="py-20 lg:py-28 bg-page">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl font-bold text-primary">هل تعاني من فوضى الطلبات عبر الرسائل؟</h2>
              <ul className="space-y-4 text-secondary">
                <li className="flex items-start gap-3">
                  <div className="mt-1 w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0">✕</div>
                  <p>طلبات تضيع في رسائل الواتساب وانستجرام.</p>
                </li>
                <li className="flex items-start gap-3">
                  <div className="mt-1 w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0">✕</div>
                  <p>هوية بصرية غير متناسقة وتصاميم عشوائية.</p>
                </li>
                <li className="flex items-start gap-3">
                  <div className="mt-1 w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0">✕</div>
                  <p>تكلفة باهظة لبرمجة موقع إلكتروني من الصفر.</p>
                </li>
              </ul>
            </div>
            
            <div className="bg-brand text-white p-8 lg:p-10 rounded-2xl shadow-lg">
              <h3 className="text-2xl font-bold mb-6">الحل مع زوما يبدأ من هنا</h3>
              <ul className="space-y-4">
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="text-brand-soft h-6 w-6 shrink-0" />
                  <span>موقع إلكتروني يمثل واجهة احترافية لمشروعك.</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="text-brand-soft h-6 w-6 shrink-0" />
                  <span>تصميمات شهرية لصفحاتك على السوشيال ميديا.</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="text-brand-soft h-6 w-6 shrink-0" />
                  <span>دعم فني مستمر يضمن عمل مشروعك بلا توقف.</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="text-brand-soft h-6 w-6 shrink-0" />
                  <span>بوابة عملاء لتنظيم طلباتك ومتابعة الأداء.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Launch Package Preview */}
      <section className="py-20 bg-surface">
        <div className="container mx-auto px-4 max-w-7xl text-center">
          <h2 className="text-3xl font-bold text-primary mb-4">باقة الانطلاق المتكاملة</h2>
          <p className="text-secondary max-w-2xl mx-auto mb-12">
            كل ما تحتاجه للبدء بشكل احترافي، في باقة واحدة شفافة ومناسبة لحجم عملك.
          </p>
          
          <div className="max-w-3xl mx-auto bg-white border border-brand-soft rounded-2xl shadow-md overflow-hidden">
            <div className="bg-brand-subtle p-8 border-b border-brand-soft flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="text-start">
                <h3 className="text-2xl font-bold text-brand">باقة الانطلاق</h3>
                <p className="text-sm text-secondary mt-1">التزام مبدئي لمدة 4 أشهر، ثم اشتراك شهري مرن.</p>
              </div>
              <div className="text-start md:text-end">
                <span className="text-4xl font-bold text-primary">$30</span>
                <span className="text-secondary"> / شهرياً</span>
              </div>
            </div>
            <div className="p-8">
              <div className="grid md:grid-cols-2 gap-4 text-start">
                <div className="flex items-center gap-2 text-secondary"><CheckCircle2 className="h-5 w-5 text-brand" /> موقع إلكتروني متجاوب</div>
                <div className="flex items-center gap-2 text-secondary"><CheckCircle2 className="h-5 w-5 text-brand" /> 4 تصميمات شهرية للسوشيال ميديا</div>
                <div className="flex items-center gap-2 text-secondary"><CheckCircle2 className="h-5 w-5 text-brand" /> تجهيز وكتابة المحتوى الأولي</div>
                <div className="flex items-center gap-2 text-secondary"><CheckCircle2 className="h-5 w-5 text-brand" /> دعم فني تقني مستمر</div>
                <div className="flex items-center gap-2 text-secondary"><CheckCircle2 className="h-5 w-5 text-brand" /> تقارير أداء مبسطة</div>
                <div className="flex items-center gap-2 text-secondary"><CheckCircle2 className="h-5 w-5 text-brand" /> بوابة عملاء خاصة (Client Portal)</div>
              </div>
              <div className="mt-8 pt-8 border-t border-border-subtle">
                <Button size="lg" asChild className="w-full md:w-auto">
                  <Link href="/launch-package">اكتشف تفاصيل الباقة</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Overview */}
      <section className="py-20 bg-page border-y border-border-subtle">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-primary mb-4">خدماتنا الرئيسية</h2>
            <p className="text-secondary max-w-2xl mx-auto">
              نقدم لك مجموعة متكاملة من الخدمات الرقمية التي تركز على نمو مشروعك وتنظيمه، سواء ضمن باقة الانطلاق أو كخدمات مستقلة.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <CardTitle>تصميم وتطوير المواقع</CardTitle>
                <CardDescription>مواقع إلكترونية سريعة ومتجاوبة مع الهواتف</CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-secondary">
                نبني لك واجهة رقمية تعكس جودة مشروعك، وتسهل على عملائك التعرف على خدماتك ومنتجاتك بكل وضوح.
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>تصميم المحتوى البصري</CardTitle>
                <CardDescription>تصاميم احترافية للسوشيال ميديا</CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-secondary">
                نحافظ على ظهورك بشكل احترافي ومستمر أمام جمهورك، من خلال تصميمات تعكس هويتك البصرية بدقة.
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>الدعم التقني والصيانة</CardTitle>
                <CardDescription>راحة بال تامة من المشاكل التقنية</CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-secondary">
                فريق زوما دائماً بجانبك للتأكد من أن موقعك يعمل بكفاءة ولتطبيق أي تحديثات تحتاجها في المستقبل.
              </CardContent>
            </Card>
          </div>
          <div className="mt-12 text-center">
            <Button variant="outline" asChild>
              <Link href="/services" className="gap-2">
                عرض كافة الخدمات <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 max-w-7xl">
          <h2 className="text-3xl font-bold text-primary text-center mb-16">كيف تبدأ معنا؟</h2>
          <div className="grid md:grid-cols-4 gap-8 relative">
            <div className="hidden md:block absolute top-6 left-[10%] right-[10%] h-0.5 bg-border-subtle" />
            
            <div className="relative text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-brand text-white flex items-center justify-center font-bold text-xl mx-auto relative z-10">1</div>
              <h3 className="font-bold text-primary text-lg">أخبرنا عن مشروعك</h3>
              <p className="text-sm text-secondary">احجز مكالمة لنتعرف على تحدياتك وأهدافك بدقة.</p>
            </div>
            
            <div className="relative text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-brand text-white flex items-center justify-center font-bold text-xl mx-auto relative z-10">2</div>
              <h3 className="font-bold text-primary text-lg">ننظم المحتوى والهوية</h3>
              <p className="text-sm text-secondary">نجمع المعلومات اللازمة ونضع خطة بصرية تناسبك.</p>
            </div>
            
            <div className="relative text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-brand text-white flex items-center justify-center font-bold text-xl mx-auto relative z-10">3</div>
              <h3 className="font-bold text-primary text-lg">تصميم وانطلاق الموقع</h3>
              <p className="text-sm text-secondary">نبني ونطلق واجهتك الرقمية بأفضل المعايير التقنية.</p>
            </div>
            
            <div className="relative text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-brand text-white flex items-center justify-center font-bold text-xl mx-auto relative z-10">4</div>
              <h3 className="font-bold text-primary text-lg">شراكة ونمو مستمر</h3>
              <p className="text-sm text-secondary">نتابع الدعم والتحديثات لضمان تطور مشروعك.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Preview */}
      <section className="py-20 bg-page border-t border-border-subtle">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-primary mb-4">الأسئلة الشائعة</h2>
          </div>
          <Accordion 
            items={[
              {
                title: "ماذا تشمل باقة الانطلاق؟",
                children: "تشمل الباقة موقع إلكتروني احترافي متجاوب، 4 تصميمات شهرية لوسائل التواصل الاجتماعي، مساعدة في تجهيز المحتوى الأولي، دعم تقني مستمر، وتقارير أداء دورية، وكل ذلك متاح من خلال بوابة عملاء خاصة بك."
              },
              {
                title: "لماذا يوجد التزام مبدئي لمدة 4 أشهر؟",
                children: "نقدم قيمة عالية وتكلفة تأسيس مخفضة في البداية (تصميم وبناء الموقع). الالتزام لمدة 4 أشهر يضمن لنا تغطية تكاليف التأسيس، ويضمن لك شراكة مستقرة ونتائج ملموسة."
              },
              {
                title: "هل تكلفة الاستضافة متضمنة في الباقة؟",
                children: "نعم، الاستضافة السحابية الأساسية متضمنة في الباقة لضمان عمل موقعك بأمان وسرعة."
              }
            ]} 
          />
          <div className="mt-8 text-center">
            <Link href="/faq" className="text-brand hover:underline font-medium">عرض كافة الأسئلة الشائعة</Link>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-brand text-white">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <h2 className="text-3xl lg:text-4xl font-bold mb-6">خلّي وجود مشروعك الرقمي مرتب من البداية</h2>
          <p className="text-brand-soft text-lg mb-10">
            انضم إلى زوما واكتشف كيف يمكن للتقنية المنظمة أن تختصر عليك الوقت والجهد وتزيد من مبيعاتك.
          </p>
          <Button size="lg" variant="secondary" asChild className="text-brand hover:bg-brand-soft border-transparent bg-white">
            <Link href="/book">احجز مكالمة تعريفية الآن</Link>
          </Button>
        </div>
      </section>
    </>
  )
}
