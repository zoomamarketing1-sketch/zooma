import { Metadata } from "next"

export const metadata: Metadata = {
  title: "شروط الخدمة | زوما",
  description: "شروط الخدمة الخاصة بمنصة زوما",
}

export default function TermsPage() {
  return (
    <div className="flex-1 flex flex-col bg-page h-screen">
      <div className="max-w-4xl w-full mx-auto p-4 sm:p-8 flex flex-col h-full">
        <h1 className="text-3xl font-bold text-primary mb-6 text-center">شروط الخدمة</h1>
        
        <div className="flex-1 bg-surface rounded-xl shadow-sm border border-border-subtle overflow-hidden">
          <iframe 
            src="/legal/zooma-terms-of-service-ar.pdf" 
            className="w-full h-full"
            title="شروط الخدمة"
          />
        </div>
        
        <div className="mt-4 text-center">
          <a href="/legal/zooma-terms-of-service-ar.pdf" download className="text-brand hover:underline font-medium">
            تنزيل نسخة PDF
          </a>
        </div>
      </div>
    </div>
  )
}
