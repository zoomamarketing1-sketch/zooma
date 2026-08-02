import Link from "next/link"
import { Logo } from "@/components/ui/logo"

export function PublicFooter() {
  return (
    <footer className="bg-slate-950 text-slate-300 py-12 lg:py-16 border-t border-slate-900 mt-auto">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          
          <div className="flex flex-col gap-4">
            <Logo isDark />
            <p className="text-slate-400 text-sm leading-relaxed max-w-xs mt-2">
              شريكك الرقمي لتطوير أعمالك. نقدم لك موقع احترافي، تصميمات مستمرة، وعمليات تقنية منظمة لتنمية مشروعك.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-white font-semibold mb-2">روابط سريعة</h3>
            <Link href="/" className="hover:text-brand transition-colors w-fit focus-ring rounded-sm">الرئيسية</Link>
            <Link href="/services" className="hover:text-brand transition-colors w-fit focus-ring rounded-sm">الخدمات</Link>
            <Link href="/launch-package" className="hover:text-brand transition-colors w-fit focus-ring rounded-sm">باقة الانطلاق</Link>
            <Link href="/work" className="hover:text-brand transition-colors w-fit focus-ring rounded-sm">أعمالنا</Link>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-white font-semibold mb-2">معلومات</h3>
            <Link href="/about" className="hover:text-brand transition-colors w-fit focus-ring rounded-sm">من نحن</Link>
            <Link href="/faq" className="hover:text-brand transition-colors w-fit focus-ring rounded-sm">الأسئلة الشائعة</Link>
            <Link href="/privacy" className="hover:text-brand transition-colors w-fit focus-ring rounded-sm">سياسة الخصوصية</Link>
            <Link href="/terms" className="hover:text-brand transition-colors w-fit focus-ring rounded-sm">الشروط والأحكام</Link>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-white font-semibold mb-2">تواصل معنا</h3>
            <Link href="/book" className="hover:text-brand transition-colors w-fit focus-ring rounded-sm">احجز مكالمة استشارية</Link>
            <a href="mailto:hello@zooma.local" className="hover:text-brand transition-colors w-fit focus-ring rounded-sm" dir="ltr">hello@zooma.local</a>
            {/* Social placeholers */}
            <div className="flex gap-4 mt-2">
              <div className="w-8 h-8 rounded-full bg-slate-800 animate-pulse"></div>
              <div className="w-8 h-8 rounded-full bg-slate-800 animate-pulse"></div>
              <div className="w-8 h-8 rounded-full bg-slate-800 animate-pulse"></div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <p>© {new Date().getFullYear()} ZOOMA. جميع الحقوق محفوظة.</p>
          <div className="flex items-center gap-4">
            <span>عربي</span>
            <span className="opacity-50">English (Soon)</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
