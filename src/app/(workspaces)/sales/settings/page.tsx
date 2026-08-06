import { requireSalesContext } from '@/modules/auth/application/sales-context'

export const metadata = {
  title: 'الإعدادات | مبيعات ZOOMA',
}

export default async function SalesSettingsPage() {
  const ctx = await requireSalesContext('sales.workspace.read')

  return (
    <div className="max-w-2xl mx-auto space-y-6 text-right" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold text-white">إعدادات المبيعات الشخصية</h1>
        <p className="text-slate-400 text-sm mt-1">تعديل الملف الشخصي والتفضيلات الآمنة</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
        <div>
          <label className="block text-xs text-slate-400 mb-1">الاسم</label>
          <input type="text" value={ctx.user.name ?? ''} disabled className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-500 focus:outline-none cursor-not-allowed" />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">البريد الإلكتروني</label>
          <input type="email" value={ctx.user.email} disabled className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-500 focus:outline-none cursor-not-allowed" />
        </div>
        <p className="text-xs text-slate-500">تعديل البيانات الأساسية متاح فقط من خلال لوحة إدارة النظام.</p>
      </div>
    </div>
  )
}
