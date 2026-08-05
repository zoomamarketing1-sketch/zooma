import { requireAdminContext } from '@/modules/auth/application/admin-context';
import { getAdminApprovals } from '@/modules/admin/application/admin-services';
import Link from 'next/link';

export const metadata = {
  title: 'الموافقات | ZOOMA Admin',
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'COMPLETED':
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">مكتمل</span>;
    case 'PENDING':
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">قيد الانتظار</span>;
    default:
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-700 text-slate-300 border border-slate-600">{status}</span>;
  }
};

export default async function ApprovalsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const ctx = await requireAdminContext({ permission: 'admin.approvals.read' });
  const sp = await searchParams;
  const statusFilter = sp.status as string | undefined;
  const approvals = await getAdminApprovals(ctx, statusFilter);

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-400 to-orange-500 mb-1">الموافقات</h1>
          <p className="text-sm text-slate-400">إدارة ومتابعة طلبات الموافقة للعملاء.</p>
        </div>
        
        <div className="flex gap-2 bg-white/5 p-1 rounded-xl backdrop-blur-md border border-white/10">
          <Link href="/admin/approvals" className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${!statusFilter ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>الكل</Link>
          <Link href="/admin/approvals?status=PENDING" className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${statusFilter === 'PENDING' ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>قيد الانتظار</Link>
          <Link href="/admin/approvals?status=COMPLETED" className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${statusFilter === 'COMPLETED' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>مكتمل</Link>
        </div>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden">
        {approvals.length === 0 ? (
          <div className="p-16 text-center text-slate-400 flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <span className="text-3xl opacity-50">📋</span>
            </div>
            <span className="text-lg">لا يوجد طلبات موافقة حالياً.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-white/5 border-b border-white/10">
                <tr>
                  <th className="px-6 py-4 text-slate-300 font-semibold whitespace-nowrap">المحتوى</th>
                  <th className="px-6 py-4 text-slate-300 font-semibold whitespace-nowrap">العميل</th>
                  <th className="px-6 py-4 text-slate-300 font-semibold whitespace-nowrap">الحالة</th>
                  <th className="px-6 py-4 text-slate-300 font-semibold whitespace-nowrap">القرارات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {approvals.map((item) => (
                  <tr key={item.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap text-white font-bold text-base">
                      {item.contentItem?.title || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center shrink-0">
                          <span className="text-indigo-400 text-xs font-bold">{item.tenant?.name?.substring(0, 1) || '?'}</span>
                        </div>
                        <span className="text-slate-200 font-medium">{item.tenant?.name || '-'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(item.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-2 rounded-full bg-white/10 text-white text-xs font-mono border border-white/20 group-hover:bg-indigo-500/20 group-hover:text-indigo-300 group-hover:border-indigo-500/30 transition-colors">
                        {item.decisions?.length || 0}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
