import { requireAdminContext } from '@/modules/auth/application/admin-context';
import { getAdminLeads } from '@/modules/admin/application/admin-services';
import Link from 'next/link';

export const metadata = {
  title: 'إدارة علاقات العملاء | ZOOMA Admin',
};

export default async function CRMPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const ctx = await requireAdminContext({ permission: 'admin.crm.read' });
  const sp = await searchParams;
  const page = sp.page ? parseInt(sp.page, 10) : 1;
  const leads = await getAdminLeads(ctx, page);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white">إدارة علاقات العملاء</h1>
      </div>

      <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
        {leads.leads.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            لا يوجد عملاء محتملين حالياً.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-slate-800/40 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 text-slate-400 font-medium">الاسم</th>
                  <th className="px-4 py-3 text-slate-400 font-medium">الشركة</th>
                  <th className="px-4 py-3 text-slate-400 font-medium hidden md:table-cell">البريد الإلكتروني</th>
                  <th className="px-4 py-3 text-slate-400 font-medium">الحالة</th>
                  <th className="px-4 py-3 text-slate-400 font-medium hidden lg:table-cell">تاريخ الإنشاء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {leads.leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-white font-medium">{lead.firstName} {lead.lastName || ''}</td>
                    <td className="px-4 py-3">{lead.companyName || '—'}</td>
                    <td className="px-4 py-3 text-slate-400 hidden md:table-cell">{lead.email || '—'}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300">{lead.status}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs hidden lg:table-cell">
                      {new Date(lead.createdAt).toLocaleDateString('ar-SA')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {leads.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          {page > 1 && (
            <Link href={`/admin/crm?page=${page - 1}`} className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-slate-700 transition-colors">السابق</Link>
          )}
          <span className="px-3 py-1.5 text-xs text-slate-400">{page} / {leads.totalPages}</span>
          {page < leads.totalPages && (
            <Link href={`/admin/crm?page=${page + 1}`} className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-slate-700 transition-colors">التالي</Link>
          )}
        </div>
      )}
    </div>
  );
}
