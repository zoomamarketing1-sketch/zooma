import { Accordion } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export const metadata = {
  title: "الأسئلة الشائعة | ZOOMA",
  description: "كل ما تريد معرفته عن خدمات زوما، باقة الانطلاق، وسياسات العمل.",
}

const FAQ_DATA = [
  {
    category: "الباقة والتسعير",
    questions: [
      {
        q: "ماذا تشمل باقة الانطلاق (30$ شهرياً)؟",
        a: "تشمل تصميم وتطوير موقع إلكتروني تعريفي، 4 تصاميم سوشيال ميديا شهرياً، استضافة وحماية الموقع، وبوابة عملاء مخصصة لرفع ومتابعة طلباتك بالإضافة للدعم التقني المستمر."
      },
      {
        q: "لماذا يوجد التزام لمدة 4 أشهر؟",
        a: "تتطلب بداية العمل جهداً ووقتاً لبناء الموقع الإلكتروني وتجهيز الهوية وتأسيس النظام. الالتزام المبدئي يغطي هذه التكاليف التأسيسية التي نتحملها، لتتمتع بعدها باشتراك شهري مرن."
      },
      {
        q: "ماذا يحدث بعد انتهاء الـ 4 أشهر؟",
        a: "يتحول اشتراكك إلى اشتراك شهري مرن وقابل للإلغاء في أي وقت، وستستمر في الاستفادة من التصاميم الشهرية والدعم وبقاء موقعك فعالاً."
      }
    ]
  },
  {
    category: "تطوير الموقع التقني",
    questions: [
      {
        q: "من يمتلك الموقع والمحتوى؟",
        a: "أنت تمتلك المحتوى الخاص بك بالكامل. بخصوص برمجة الموقع، هي مبنية على أنظمة زوما، طالما اشتراكك فعال سيبقى الموقع يعمل بأفضل كفاءة."
      },
      {
        q: "هل يمكنني تحديث الموقع بنفسي؟",
        a: "نعم، إذا طلبت نظام إدارة محتوى (CMS). ولكننا ننصح بأن تترك التحديثات لنا عبر نظام التذاكر في بوابة العملاء لضمان عدم حدوث مشاكل فنية."
      },
      {
        q: "هل الاستضافة متضمنة؟",
        a: "نعم، الاستضافة السحابية الآمنة والسريعة متضمنة بالكامل داخل رسوم الباقة."
      }
    ]
  },
  {
    category: "خدمات إضافية",
    questions: [
      {
        q: "هل تديرون حملات الإعلانات الممولة؟",
        a: "باقة الانطلاق لا تشمل تمويل أو إدارة الحملات (Media Buying)، لكننا نقدم هذه الخدمة بشكل منفصل وحسب ميزانيتك التسويقية."
      },
      {
        q: "هل يمكنني طلب أكثر من 4 تصاميم شهرياً؟",
        a: "بالتأكيد، يمكنك طلب حزم تصاميم إضافية عبر بوابة العملاء بتكلفة إضافية واضحة ومحددة."
      }
    ]
  }
]

export default function FaqPage() {
  return (
    <div className="container mx-auto px-4 max-w-3xl py-16 lg:py-24">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold text-primary mb-4">الأسئلة الشائعة</h1>
        <p className="text-secondary text-lg">إجابات شفافة وواضحة لكل استفساراتك حول شراكتنا.</p>
      </div>

      <div className="space-y-12">
        {FAQ_DATA.map((section, index) => (
          <div key={index}>
            <h2 className="text-xl font-bold text-primary mb-6 border-b border-border-subtle pb-2">
              {section.category}
            </h2>
            <Accordion 
              items={section.questions.map(q => ({
                title: q.q,
                children: q.a
              }))} 
            />
          </div>
        ))}
      </div>

      <div className="mt-16 bg-surface-muted p-8 rounded-2xl border border-border-subtle text-center">
        <h3 className="text-xl font-bold text-primary mb-2">لم تجد إجابة لسؤالك؟</h3>
        <p className="text-secondary mb-6">نحن هنا لمساعدتك والإجابة على كافة تفاصيل مشروعك.</p>
        <Button asChild>
          <Link href="/book">تواصل معنا</Link>
        </Button>
      </div>
    </div>
  )
}
