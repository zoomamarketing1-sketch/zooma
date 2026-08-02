import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Target, ShieldCheck, HeartHandshake, Zap } from "lucide-react"

export const metadata = {
  title: "من نحن | ZOOMA",
  description: "تعرف على رؤية ورسالة زوما في دعم المشاريع الصغيرة بالتقنية والنمو المستدام.",
}

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 max-w-4xl py-16 lg:py-24">
      <div className="text-center mb-16 space-y-4">
        <h1 className="text-4xl font-bold text-primary">لماذا زوما؟</h1>
        <p className="text-xl text-secondary leading-relaxed">
          نحن نؤمن بأن التقنية لا يجب أن تكون معقدة أو مكلفة، بل يجب أن تكون أداة لتمكين كل صاحب مشروع من النمو بثقة.
        </p>
      </div>

      <div className="prose prose-slate prose-lg max-w-none text-secondary">
        <p>
          بدأت فكرة زوما بعد ملاحظة التحديات الكبيرة التي تواجه أصحاب المشاريع الصغيرة؛ فإما أن يتجهوا لوكالات تسويق وتطوير باهظة التكلفة، أو يعتمدوا على حلول مؤقتة وفوضوية عبر رسائل الواتساب والجهود الفردية المشتتة.
        </p>
        <p>
          دورنا في زوما هو أن نكون الشريك الرقمي الذي يوفر الأساس القوي (موقع إلكتروني)، والهوية المستمرة (تصاميم متجددة)، والظهر التقني (الدعم المستمر) في مكان واحد وبتكلفة شهرية يمكن التنبؤ بها.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 mt-16">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-6 w-6 text-brand" />
              <CardTitle>الشفافية أولاً</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="text-secondary text-sm">
            لا توجد تكاليف خفية ولا وعود مبالغ فيها. نوضح لك بدقة ما تحصل عليه ضمن الباقة وما يتطلب ميزانية إضافية.
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Target className="h-6 w-6 text-brand" />
              <CardTitle>التركيز على القيمة</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="text-secondary text-sm">
            نبتعد عن الحلول التقنية المعقدة التي لا تحتاجها، ونركز على الأدوات التي تجلب لك نتائج ملموسة وتنظم وقتك.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <HeartHandshake className="h-6 w-6 text-brand" />
              <CardTitle>شراكة مستمرة</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="text-secondary text-sm">
            نحن لسنا مبرمجين مستقلين ينتهي دورهم بتسليم المشروع. نحن فريق دعم مستمر يرافقك في كل مراحل نمو مشروعك.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Zap className="h-6 w-6 text-brand" />
              <CardTitle>سرعة الإنجاز</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="text-secondary text-sm">
            بفضل عملياتنا المنظمة، نضمن لك إطلاق موقعك وتجهيز المحتوى الخاص بك في وقت قياسي وبجودة عالية.
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
