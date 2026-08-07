import { AlertCircle } from "lucide-react"

export const metadata = {
  title: "سياسة الخصوصية | ZOOMA",
  description: "سياسة الخصوصية لمنصة زوما.",
}

export default function PrivacyPage() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl text-right" dir="rtl">
      <div className="mb-12 border-b border-border-subtle pb-8">
        <h1 className="text-4xl font-bold text-primary mb-4">سياسة الخصوصية - ZOOMA Marketing & Tech Solutions</h1>
      </div>

      <div className="bg-surface p-8 sm:p-10 rounded-2xl shadow-sm border border-border-subtle text-secondary leading-relaxed text-lg">
        <p>
          تلتزم وكالة ZOOMA بصفتها وسيطاً تقنياً بحماية خصوصية عملائها وبياناتهم. نحن نجمع المعلومات الأساسية حصرياً لغايات تقديم الخدمات الرقمية، إدارة سير العمل، وتحسين جودة العمل المشترك. لا نقوم ببيع أو مشاركة بياناتك مع أي أطراف ثالثة، ويتم تشفير بيانات الاعتماد بأعلى المعايير الأمنية. باستخدامك لمنصتنا، فإنك توافق على جمع واستخدام هذه المعلومات وفقاً للأنظمة والقوانين المعمول بها.
        </p>
      </div>
    </div>
  )
}
