import { requireAdminContext } from '@/modules/auth/application/admin-context';
import { getAdminLeads } from '@/modules/admin/application/admin-services';
import Link from 'next/link';

export const metadata = {
  title: 'إدارة علاقات العملاء | ZOOMA Admin',
  description: 'إدارة العملاء المحتملين، الفرص، وعروض الأسعار',
};

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  NEW: { label: 'جديد', color: 'bg-blue-900/30 text-blue-300 border-blue-800' },
  CONTACTED: { label: 'تواصل', color: 'bg-indigo-900/30 text-indigo-300 border-indigo-800' },
  QUALIFYING: { label: 'تأهيل', color: 'bg-violet-900/30 text-violet-300 border-violet-800' },
  QUALIFIED: { label: 'مؤهل', color: 'bg-purple-900/30 text-purple-300 border-purple-800' },
  UNQUALIFIED: { label: 'غير مؤهل', color: 'bg-slate-800/50 text-slate-400 border-slate-700' },
  CONVERTED: { label: 'محوّل', color: 'bg-green-900/30 text-green-300 border-green-800' },
  LOST: { label: 'خسارة', color: 'bg-red-900/30 text-red-400 border-red-800' },
  ARCHIVED: { label: 'أرشيف', color: 'bg-slate-900/50 text-slate-500 border-slate-800' },
};

const SOURCE_LABELS: Record<string, string> = {
  INSTAGRAM: 'إنستغرام',
  FACEBOOK: 'فيسبوك',
  WHATSAPP: 'واتساب',
  WEBSITE: 'الموقع',
  REFERRAL: 'إحالة',
  OUTBOUND: 'صادر',
  EVENT: 'فعالية',
  PARTNER: 'شريك',
  OTHER: 'أخرى',
};

function formatCurrency(minor: number, currency = 'SAR') {
  return (minor / 100).toLocaleString('ar-SA', { style: 'currency', currency });
}

export default async function CRMPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string; search?: string }>;
}) {
  const ctx = await requireAdminContext({ permission: 'admin.crm.read' });
  const sp = await searchParams;
  const page = sp.page ? parseInt(sp.page, 10) : 1;
  const status = sp.status;
  const search = sp.search;

  const result = await getAdminLeads(ctx, page, { status, search });

  const buildUrl = (params: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { page: '1', status, search, ...params };
    Object.entries(merged).forEach(([k, v]) => { if (v) p.set(k, v); });
    return `/admin/crm?${p.toString()}`;
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">إدارة علاقات العملاء</h1>
          <p className="text-slate-400 text-sm mt-1">{result.total} عميل محتمل إجمالاً</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/admin/crm/leads/new"
            className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg text-sm font-medium transition-colors"
          >
            + عميل محتمل جديد
          </Link>
          <Link
            href="/admin/crm/opportunities"
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-lg text-sm transition-colors"
          >
            الفرص
          </Link>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {[undefined, 'NEW', 'CONTACTED', 'QUALIFYING', 'QUALIFIED', 'CONVERTED', 'LOST'].map((s) => (
          <Link
            key={s ?? 'all'}
            href={buildUrl({ status: s, page: '1' })}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
              status === s
                ? 'bg-violet-600 text-white border-violet-600'
                : 'bg-slate-800/50 text-slate-400 border-slate-700 hover:text-white hover:bg-slate-700'
            }`}
          >
            {s ? (STATUS_LABELS[s]?.label ?? s) : 'الكل'}
          </Link>
        ))}
      </div>

      {/* Table */}
      <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
        {result.leads.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">🎯</div>
            <p className="text-slate-400 text-sm">لا يوجد عملاء محتملين بهذه الفلاتر.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-slate-800/40 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 text-slate-400 font-medium">الشركة / جهة الاتصال</th>
                  <th className="px-4 py-3 text-slate-400 font-medium hidden md:table-cell">المصدر</th>
                  <th className="px-4 py-3 text-slate-400 font-medium hidden md:table-cell">القيمة المتوقعة</th>
                  <th className="px-4 py-3 text-slate-400 font-medium">الحالة</th>
                  <th className="px-4 py-3 text-slate-400 font-medium hidden lg:table-cell">المسؤول</th>
                  <th className="px-4 py-3 text-slate-400 font-medium hidden lg:table-cell">التاريخ</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {result.leads.map((lead) => {
                  const statusInfo = STATUS_LABELS[lead.status] ?? { label: lead.status, color: 'bg-slate-800 text-slate-400 border-slate-700' };
                  return (
                    <tr key={lead.id} className="hover:bg-slate-700/20 transition-colors group">
                      <td className="px-4 py-3">
                        <div className="font-medium text-white">{lead.companyName}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{lead.contactName}</div>
                        {lead.email && <div className="text-xs text-slate-500 mt-0.5">{lead.email}</div>}
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="text-xs text-slate-400">{SOURCE_LABELS[lead.source] ?? lead.source}</span>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        {lead.estimatedValueMinor > 0 ? (
                          <span className="text-violet-300 font-medium text-xs">{formatCurrency(lead.estimatedValueMinor, lead.currency)}</span>
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${statusInfo.color}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <span className="text-xs text-slate-400">{(lead as { assignedAgent?: { name?: string | null } | null }).assignedAgent?.name ?? '—'}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-xs hidden lg:table-cell">
                        {new Date(lead.createdAt).toLocaleDateString('ar-SA')}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/crm/leads/${lead.id}`}
                          className="text-xs text-violet-400 hover:text-violet-300 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          عرض ←
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {result.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {page > 1 && (
            <Link href={buildUrl({ page: String(page - 1) })} className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-slate-700 transition-colors">
              السابق
            </Link>
          )}
          <span className="px-3 py-1.5 text-xs text-slate-400">{page} / {result.totalPages}</span>
          {page < result.totalPages && (
            <Link href={buildUrl({ page: String(page + 1) })} className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-slate-700 transition-colors">
              التالي
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
