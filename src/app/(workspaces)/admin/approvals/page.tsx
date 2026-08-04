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
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <h1 className="text-2xl font-bold text-white">الموافقات</h1>
        
        <div className="flex gap-2">
          <Link href="/admin/approvals" className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${!statusFilter ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'}`}>الكل</Link>
          <Link href="/admin/approvals?status=PENDING" className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${statusFilter === 'PENDING' ? 'bg-amber-600/80 text-white' : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'}`}>قيد الانتظار</Link>
          <Link href="/admin/approvals?status=COMPLETED" className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${statusFilter === 'COMPLETED' ? 'bg-emerald-600/80 text-white' : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'}`}>مكتمل</Link>
        </div>
      </div>

      <div className="bg-slate-800 rounded-xl border border-slate-700/50 overflow-hidden shadow-sm">
        {approvals.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            لا يوجد طلبات موافقة حالياً.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-slate-800 border-b border-slate-700">
                <tr>
                  <th className="px-6 py-4 text-slate-400 font-medium whitespace-nowrap">المحتوى</th>
                  <th className="px-6 py-4 text-slate-400 font-medium whitespace-nowrap">العميل</th>
                  <th className="px-6 py-4 text-slate-400 font-medium whitespace-nowrap">الحالة</th>
                  <th className="px-6 py-4 text-slate-400 font-medium whitespace-nowrap">القرارات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {approvals.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-white font-medium">{item.contentItem?.title || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-white">{item.tenant?.name || '-'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(item.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-400 text-xs font-medium">
                      {item.decisions?.length || 0} {(item.decisions?.length || 0) === 1 ? 'قرار' : 'قرارات'}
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
