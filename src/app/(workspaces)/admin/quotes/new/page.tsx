import { requireAdminContext } from '@/modules/auth/application/admin-context'
import Link from 'next/link'

export const metadata = {
  title: 'إنشاء عرض سعر جديد | ZOOMA Admin',
}

export default async function AdminNewQuotePage() {
  await requireAdminContext({ permission: 'admin.quotes.manage' })

  return (
    <div className="max-w-2xl mx-auto space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold text-white">إنشاء عرض سعر جديد</h1>
        <p className="text-slate-400 text-sm mt-1">تجهيز عرض سعر وإرساله للمراجعة الداخلية والعميل</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="bg-slate-950 border border-slate-850 p-4 rounded-lg text-sm text-slate-300">
          💡 يمكنك إنشاء عروض الأسعار مباشرة من داخل صفحة الفرصة أو العميل المحتمل لربط البيانات تلقائياً.
        </div>

        <form className="space-y-4 mt-6">
          <div>
            <label className="block text-xs text-slate-400 mb-1">الشركة المستهدفة</label>
            <input type="text" placeholder="اسم الشركة" className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500" required />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">البريد الإلكتروني للجهة المستلمة</label>
            <input type="email" placeholder="email@example.com" className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500" required />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">بنود عرض السعر (الوصف والسعر بالريال السعودي)</label>
            <div className="grid grid-cols-3 gap-2">
              <input type="text" placeholder="البند بالعربية" className="col-span-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500" required />
              <input type="number" placeholder="السعر بالهللة" className="col-span-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500" required />
            </div>
          </div>
          <button type="submit" disabled className="w-full py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-lg text-sm font-medium transition-colors cursor-not-allowed opacity-50">
            حفظ كمسودة (يتم إنشاؤه عبر العمليات والفرص)
          </button>
        </form>
      </div>
    </div>
  )
}
