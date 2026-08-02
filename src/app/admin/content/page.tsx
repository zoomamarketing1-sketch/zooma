import { requireAdminContext } from '@/modules/auth/application/admin-context';
import { getAdminContent } from '@/modules/admin/application/admin-services';
import Link from 'next/link';

export const metadata = {
  title: 'إدارة المحتوى | ZOOMA Admin',
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'PUBLISHED':
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">منشور</span>;
    case 'APPROVED':
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">معتمد</span>;
    case 'REVIEW':
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">قيد المراجعة</span>;
    case 'DRAFT':
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-500/10 text-slate-400 border border-slate-500/20">مسودة</span>;
    default:
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-700 text-slate-300 border border-slate-600">{status}</span>;
  }
};

export default async function ContentPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string }>;
}) {
  const ctx = await requireAdminContext({ permission: 'admin.content.read' });
  const sp = await searchParams;
  const page = sp.page ? parseInt(sp.page, 10) : 1;
  const statusFilter = sp.status as any /* eslint-disable-line @typescript-eslint/no-explicit-any */;
  const content = await getAdminContent(ctx, page, statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <h1 className="text-2xl font-bold text-white">إدارة المحتوى</h1>
        
        <div className="flex gap-2">
          <Link href="/admin/content" className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${!statusFilter ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'}`}>الكل</Link>
          <Link href="/admin/content?status=DRAFT" className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${statusFilter === 'DRAFT' ? 'bg-slate-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'}`}>مسودة</Link>
          <Link href="/admin/content?status=REVIEW" className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${statusFilter === 'REVIEW' ? 'bg-amber-600/80 text-white' : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'}`}>قيد المراجعة</Link>
          <Link href="/admin/content?status=APPROVED" className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${statusFilter === 'APPROVED' ? 'bg-blue-600/80 text-white' : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'}`}>معتمد</Link>
          <Link href="/admin/content?status=PUBLISHED" className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${statusFilter === 'PUBLISHED' ? 'bg-emerald-600/80 text-white' : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'}`}>منشور</Link>
        </div>
      </div>

      <div className="bg-slate-800 rounded-xl border border-slate-700/50 overflow-hidden shadow-sm">
        {content.items.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            لا يوجد محتوى حالياً.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-slate-800 border-b border-slate-700">
                <tr>
                  <th className="px-6 py-4 text-slate-400 font-medium whitespace-nowrap">العنوان</th>
                  <th className="px-6 py-4 text-slate-400 font-medium whitespace-nowrap">العميل</th>
                  <th className="px-6 py-4 text-slate-400 font-medium whitespace-nowrap">الحالة</th>
                  <th className="px-6 py-4 text-slate-400 font-medium whitespace-nowrap">آخر تحديث</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {content.items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-white font-medium">{item.title}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-white">{item.tenant?.name || '-'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(item.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-400 text-xs">
                      {new Date(item.updatedAt).toLocaleDateString('ar-SA')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {content.totalPages > 1 && (
        <div className="flex justify-center space-x-2 space-x-reverse mt-6">
          {page > 1 && (
            <Link
              href={`/admin/content?page=${page - 1}${statusFilter ? `&status=${statusFilter}` : ''}`}
              className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
            >
              السابق
            </Link>
          )}
          <span className="px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-purple-400 font-medium">
            {page} / {content.totalPages}
          </span>
          {page < content.totalPages && (
            <Link
              href={`/admin/content?page=${page + 1}${statusFilter ? `&status=${statusFilter}` : ''}`}
              className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
            >
              التالي
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
