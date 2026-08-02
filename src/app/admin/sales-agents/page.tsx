import { requireAdminContext } from '@/modules/auth/application/admin-context';

export const metadata = {
  title: 'مندوبو المبيعات | ZOOMA Admin',
};

export default async function SalesAgentsPage() {
  await requireAdminContext({ permission: 'admin.sales_agents.read' });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white">مندوبو المبيعات</h1>
      </div>

      <div className="bg-slate-800 rounded-xl border border-slate-700/50 p-12 text-center shadow-sm">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-700/50 text-slate-400 mb-4 border border-slate-600/50">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
        <h2 className="text-lg font-medium text-white mb-2">قيد التطوير</h2>
        <p className="text-slate-400 text-sm max-w-md mx-auto">
          تتوفر بيانات مندوبي المبيعات في المرحلة القادمة. جاري العمل على تطوير لوحة تحكم مخصصة لإدارة المبيعات وتتبع الأداء.
        </p>
      </div>
    </div>
  );
}
