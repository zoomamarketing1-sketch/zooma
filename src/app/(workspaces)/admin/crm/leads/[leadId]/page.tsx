import { requireAdminContext } from '@/modules/auth/application/admin-context'
import { getLeadById } from '@/modules/crm/application/lead-service'
import { prisma } from '@/lib/db/prisma'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export const metadata = {
  title: 'تفاصيل العميل المحتمل | ZOOMA Admin',
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  NEW: { label: 'جديد', color: 'bg-blue-900/30 text-blue-300 border-blue-800' },
  CONTACTED: { label: 'تواصل', color: 'bg-indigo-900/30 text-indigo-300 border-indigo-800' },
  QUALIFYING: { label: 'تأهيل', color: 'bg-violet-900/30 text-violet-300 border-violet-800' },
  QUALIFIED: { label: 'مؤهل', color: 'bg-purple-900/30 text-purple-300 border-purple-800' },
  UNQUALIFIED: { label: 'غير مؤهل', color: 'bg-slate-800/50 text-slate-400 border-slate-700' },
  CONVERTED: { label: 'محوّل', color: 'bg-green-900/30 text-green-300 border-green-800' },
  LOST: { label: 'خسارة', color: 'bg-red-900/30 text-red-400 border-red-800' },
  ARCHIVED: { label: 'أرشيف', color: 'bg-slate-900/50 text-slate-500 border-slate-800' },
}

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ leadId: string }>
}) {
  const ctx = await requireAdminContext({ permission: 'admin.crm.read' })
  const { leadId } = await params

  // Get current internal tenant
  const lead = await getLeadById(ctx.internalTenantId, leadId)
  if (!lead) notFound()

  // Get all active agents for assignment dropdown
  const agents = await prisma.membership.findMany({
    where: { tenantId: ctx.internalTenantId, active: true },
    include: { user: { select: { id: true, name: true, email: true } } },
  })

  const statusInfo = STATUS_LABELS[lead.status] ?? { label: lead.status, color: 'bg-slate-800 text-slate-400 border-slate-700' }

  return (
    <div className="space-y-6" dir="rtl">
      {/* Breadcrumb */}
      <div className="text-xs text-slate-400">
        <Link href="/admin/crm" className="hover:text-white transition-colors">إدارة علاقات العملاء</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-300">{lead.companyName}</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900 p-6 rounded-xl border border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white">{lead.companyName}</h1>
            <span className={`text-xs px-2 py-0.5 rounded-full border ${statusInfo.color}`}>
              {statusInfo.label}
            </span>
          </div>
          <p className="text-slate-400 text-sm mt-1">{lead.contactName}</p>
        </div>
        <div className="flex gap-2">
          {lead.status !== 'CONVERTED' && (
            <Link
              href={`/admin/crm/opportunities/new?leadId=${lead.id}`}
              className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg text-sm font-medium transition-colors"
            >
              تحويل إلى فرصة
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Contact Info & Details */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-white border-b border-slate-800 pb-2">بيانات الاتصال</h2>
            <div className="space-y-3 text-sm">
              <div>
                <span className="text-slate-400 block text-xs">البريد الإلكتروني</span>
                <span className="text-slate-200">{lead.email ?? '—'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">رقم الهاتف</span>
                <span className="text-slate-200">{lead.phone ?? '—'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">المصدر</span>
                <span className="text-slate-200">{lead.source}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">درجة التأهيل</span>
                <span className="text-slate-200">{lead.qualification}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">مندوب المبيعات المعين</span>
                <span className="text-slate-200">{lead.assignedAgent?.name ?? 'غير معين'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Activity Timeline & Sub-items */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h2 className="text-sm font-bold text-white border-b border-slate-800 pb-4 mb-4">سجل النشاطات</h2>
            {lead.activities.length === 0 ? (
              <p className="text-slate-500 text-xs py-4 text-center">لا يوجد نشاطات مسجلة.</p>
            ) : (
              <div className="relative border-r border-slate-800 pr-6 space-y-6">
                {lead.activities.map((act) => (
                  <div key={act.id} className="relative group">
                    {/* Circle marker */}
                    <div className="absolute right-[-29px] top-1.5 w-3 h-3 rounded-full bg-slate-800 border-2 border-violet-500" />
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <span className="text-sm font-medium text-white">{act.summary}</span>
                        <span className="text-xs text-slate-500">{new Date(act.occurredAt).toLocaleString('ar-SA')}</span>
                      </div>
                      {act.details && (
                        <p className="text-xs text-slate-400 mt-1 bg-slate-950 p-2.5 rounded-lg">{act.details}</p>
                      )}
                      <div className="text-[10px] text-slate-500 mt-1">بواسطة: {act.createdByUser.name}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
