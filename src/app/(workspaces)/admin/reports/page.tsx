import { requireAdminContext } from '@/modules/auth/application/admin-context';

export const metadata = {
  title: 'التقارير | ZOOMA Admin',
};

export default async function ReportsPage() {
  await requireAdminContext({ permission: 'admin.reports.read' });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white">التقارير</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-slate-800 rounded-xl border border-slate-700/50 p-6 shadow-sm relative overflow-hidden group">
          <div className="absolute top-4 left-4">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20">
              قيد التطوير
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-slate-700/50 flex items-center justify-center text-slate-300 mb-4 border border-slate-600/50">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h2 className="text-lg font-medium text-white mb-2">تقارير العمليات</h2>
          <p className="text-slate-400 text-sm">
            نظرة شاملة على عمليات النظام، المشاريع النشطة، وحالة المواقع الإلكترونية.
          </p>
        </div>

        <div className="bg-slate-800 rounded-xl border border-slate-700/50 p-6 shadow-sm relative overflow-hidden group">
          <div className="absolute top-4 left-4">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20">
              قيد التطوير
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-slate-700/50 flex items-center justify-center text-slate-300 mb-4 border border-slate-600/50">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-lg font-medium text-white mb-2">تقارير المبيعات</h2>
          <p className="text-slate-400 text-sm">
            تحليل مبيعات الاشتراكات، الإيرادات، ومعدلات تحويل العملاء المحتملين.
          </p>
        </div>

        <div className="bg-slate-800 rounded-xl border border-slate-700/50 p-6 shadow-sm relative overflow-hidden group">
          <div className="absolute top-4 left-4">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20">
              قيد التطوير
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-slate-700/50 flex items-center justify-center text-slate-300 mb-4 border border-slate-600/50">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h2 className="text-lg font-medium text-white mb-2">تقارير الأداء</h2>
          <p className="text-slate-400 text-sm">
            مؤشرات الأداء الرئيسية (KPIs)، نشاط المستخدمين، وكفاءة العمليات.
          </p>
        </div>
      </div>
    </div>
  );
}
