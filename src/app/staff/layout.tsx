import { ReactNode } from "react"
import { requireStaffContext } from "@/modules/auth/application/staff-context"

export const metadata = {
  title: {
    template: '%s | لوحة الموظفين - ZOOMA',
    default: 'لوحة الموظفين | ZOOMA',
  },
  robots: {
    index: false,
    follow: false
  }
}

export default async function StaffLayout({ children }: { children: ReactNode }) {
  await requireStaffContext()
  
  return (
    <div className="flex h-screen bg-neutral-50 text-neutral-900" dir="rtl">
      {/* Sidebar Placeholder */}
      <div className="w-64 bg-white border-l border-neutral-200 hidden md:flex flex-col">
         <div className="p-4 font-bold text-xl border-b border-neutral-100 text-indigo-600">
           ZOOMA Staff
         </div>
         <nav className="p-4 space-y-2 flex-1">
           <a href="/staff" className="block px-3 py-2 rounded-md text-sm font-medium hover:bg-neutral-100 text-neutral-700">الرئيسية</a>
           <a href="/staff/design" className="block px-3 py-2 rounded-md text-sm font-medium hover:bg-neutral-100 text-neutral-700">مساحة التصميم</a>
         </nav>
      </div>
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header Placeholder */}
        <header className="h-16 bg-white border-b border-neutral-200 flex items-center px-4 md:px-6 justify-between">
           <h1 className="font-semibold text-lg">مساحة العمل الداخلية</h1>
           <div className="flex items-center gap-4">
             {/* Profile placeholder */}
             <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold">
               S
             </div>
           </div>
        </header>
        <main className="flex-1 overflow-auto p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
