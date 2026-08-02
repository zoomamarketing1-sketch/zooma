import BookingForm from "./form"

export const metadata = {
  title: "احجز مكالمة | ZOOMA",
  description: "تواصل معنا لحجز مكالمة استشارية والتعرف على باقة الانطلاق.",
}

export default function BookPage() {
  return (
    <div className="container mx-auto px-4 py-16 lg:py-24 max-w-7xl flex flex-col lg:flex-row gap-12 lg:gap-20 items-start">
      
      <div className="w-full lg:w-5/12 space-y-6">
        <h1 className="text-4xl font-bold text-primary">لنبدأ رحلة مشروعك الرقمية</h1>
        <p className="text-lg text-secondary leading-relaxed">
          الخطوة الأولى تبدأ بمكالمة تعارف مجانية. نود سماع تحديات مشروعك والتأكد من أننا الشريك التقني الأنسب لك.
        </p>
        
        <div className="pt-8 border-t border-border-subtle mt-8">
          <h3 className="font-bold text-primary mb-4">ماذا تتوقع من المكالمة؟</h3>
          <ul className="space-y-4">
            <li className="flex items-center gap-3 text-secondary">
              <div className="w-2 h-2 bg-brand rounded-full shrink-0" />
              <span>فهم دقيق لأهدافك وتحدياتك.</span>
            </li>
            <li className="flex items-center gap-3 text-secondary">
              <div className="w-2 h-2 bg-brand rounded-full shrink-0" />
              <span>شرح شفاف لباقة الانطلاق وكيف تخدمك.</span>
            </li>
            <li className="flex items-center gap-3 text-secondary">
              <div className="w-2 h-2 bg-brand rounded-full shrink-0" />
              <span>لا توجد التزامات أو محاولة بيع إجبارية.</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="w-full lg:w-7/12 bg-white rounded-2xl p-6 md:p-10 shadow-md border border-border-subtle">
        <h2 className="text-2xl font-bold text-primary mb-8 border-b border-border-subtle pb-4">معلومات المشروع</h2>
        <BookingForm />
      </div>

    </div>
  )
}
