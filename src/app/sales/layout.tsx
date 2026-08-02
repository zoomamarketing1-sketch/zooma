import { ReactNode } from "react"
import { redirect } from "next/navigation"
import { validateSession } from "@/modules/auth/infrastructure/session"

export default async function SalesLayout({ children }: { children: ReactNode }) {
  const sessionCtx = await validateSession()
  
  if (!sessionCtx) {
    redirect('/login')
  }

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900">
      <aside className="w-64 bg-white border-l p-4 shadow-sm">
        <h2 className="text-xl font-bold mb-6">بوابة المبيعات</h2>
        <nav className="flex flex-col gap-2">
          <a href="/sales" className="text-gray-700 hover:text-blue-600">لوحة المبيعات</a>
          <a href="/sales/leads" className="text-gray-700 hover:text-blue-600">العملاء المحتملون</a>
        </nav>
      </aside>
      <main className="flex-1 p-8 overflow-auto">
        {children}
      </main>
    </div>
  )
}
