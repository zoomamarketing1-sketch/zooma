import { requireSalesContext } from '@/modules/auth/application/sales-context'
import Link from 'next/link'

export const metadata = {
  title: 'إنشاء عرض سعر جديد | مبيعات ZOOMA',
}

export default async function SalesNewQuotePage() {
  await requireSalesContext('sales.quotes.read')

  return (
    <div className="max-w-2xl mx-auto space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold text-white">إنشاء عرض سعر جديد</h1>
        <p className="text-slate-400 text-sm mt-1">تجهيز مسودة عرض السعر</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <form className="space-y-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">الشركة</label>
            <input type="text" placeholder="اسم الشركة" className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500" required />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">البنود</label>
            <input type="text" placeholder="الوصف" className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500" required />
          </div>
          <button type="submit" disabled className="w-full py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-lg text-sm font-medium transition-colors cursor-not-allowed opacity-50">
            حفظ كمسودة
          </button>
        </form>
      </div>
    </div>
  )
}
