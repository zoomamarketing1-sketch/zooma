import { requireAdminContext } from '@/modules/auth/application/admin-context';
import { getAdminWebsites } from '@/modules/admin/application/admin-services';
import Link from 'next/link';

export const metadata = {
  title: 'المواقع الإلكترونية | ZOOMA Admin',
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'PUBLISHED':
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">منشور</span>;
    case 'DRAFT':
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-500/10 text-slate-400 border border-slate-500/20">مسودة</span>;
    case 'BUILDING':
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">جاري البناء</span>;
    case 'FAILED':
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">فشل</span>;
    default:
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-700 text-slate-300 border border-slate-600">{status}</span>;
  }
};

export default async function WebsitesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const ctx = await requireAdminContext({ permission: 'admin.websites.read' });
  const sp = await searchParams;
  const page = sp.page ? parseInt(sp.page, 10) : 1;
  const websites = await getAdminWebsites(ctx, page);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white">المواقع الإلكترونية</h1>
      </div>

      <div className="bg-slate-800 rounded-xl border border-slate-700/50 overflow-hidden shadow-sm">
        {websites.websites.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            لا يوجد مواقع إلكترونية حالياً.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-slate-800 border-b border-slate-700">
                <tr>
                  <th className="px-6 py-4 text-slate-400 font-medium whitespace-nowrap">النطاق</th>
                  <th className="px-6 py-4 text-slate-400 font-medium whitespace-nowrap">العميل</th>
                  <th className="px-6 py-4 text-slate-400 font-medium whitespace-nowrap">الحالة</th>
                  <th className="px-6 py-4 text-slate-400 font-medium whitespace-nowrap">آخر نشر</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {websites.websites.map((website) => (
                  <tr key={website.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-white font-medium dir-ltr text-left">
                      {website.domain || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-white">{website.tenant?.name || '-'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(website.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-400 text-xs">
                      {website.deployments?.[0]?.createdAt ? new Date(website.deployments[0].createdAt).toLocaleDateString('ar-SA') : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {websites.totalPages > 1 && (
        <div className="flex justify-center space-x-2 space-x-reverse mt-6">
          {page > 1 && (
            <Link
              href={`/admin/websites?page=${page - 1}`}
              className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
            >
              السابق
            </Link>
          )}
          <span className="px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-purple-400 font-medium">
            {page} / {websites.totalPages}
          </span>
          {page < websites.totalPages && (
            <Link
              href={`/admin/websites?page=${page + 1}`}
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
