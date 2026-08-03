import { Metadata } from "next"

export const metadata: Metadata = {
  title: "سياسة الخصوصية | زوما",
  description: "سياسة الخصوصية الخاصة بمنصة زوما",
}

export default function PrivacyPage() {
  return (
    <div className="flex-1 flex flex-col bg-page h-screen">
      <div className="max-w-4xl w-full mx-auto p-4 sm:p-8 flex flex-col h-full">
        <h1 className="text-3xl font-bold text-primary mb-6 text-center">سياسة الخصوصية</h1>
        
        <div className="flex-1 bg-surface rounded-xl shadow-sm border border-border-subtle overflow-hidden">
          <iframe 
            src="/legal/zooma-privacy-policy-ar.pdf" 
            className="w-full h-full"
            title="سياسة الخصوصية"
          />
        </div>
        
        <div className="mt-4 text-center">
          <a href="/legal/zooma-privacy-policy-ar.pdf" download className="text-brand hover:underline font-medium">
            تنزيل نسخة PDF
          </a>
        </div>
      </div>
    </div>
  )
}
