import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"
import { CreditCard, AlertCircle, FileText, Download } from "lucide-react"

export default async function SubscriptionPage() {
  const { tenant } = await requireClientPortalContext()

  const [subscriptions, invoices] = await Promise.all([
    prisma.subscription.findMany({
      where: { tenantId: tenant.id },
      include: { plan: true },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.invoice.findMany({
      where: { tenantId: tenant.id },
      orderBy: { createdAt: 'desc' }
    })
  ])

  const activeSubscription = subscriptions.find(s => s.status === 'ACTIVE') || subscriptions[0]

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-neutral-900">الاشتراك والفواتير</h1>
      </div>

      <section>
        <h2 className="text-lg font-bold text-neutral-900 mb-4">تفاصيل الباقة</h2>
        {!activeSubscription ? (
          <div className="bg-white border border-neutral-200 rounded-xl p-8 text-center shadow-sm">
            <CreditCard className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
            <div className="text-neutral-500">لا يوجد اشتراك فعال حالياً.</div>
          </div>
        ) : (
          <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-sm flex flex-col md:flex-row gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-xl font-bold text-neutral-900">
                  {activeSubscription.plan?.name || 'باقة مخصصة'}
                </h3>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  activeSubscription.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                  activeSubscription.status === 'CANCELED' ? 'bg-red-100 text-red-700' :
                  'bg-amber-100 text-amber-700'
                }`}>
                  {activeSubscription.status === 'ACTIVE' ? 'نشط' : 
                   activeSubscription.status === 'PAST_DUE' ? 'متأخر الدفع' : 
                   activeSubscription.status === 'CANCELED' ? 'ملغى' : activeSubscription.status}
                </span>
              </div>
              <p className="text-neutral-600 text-sm mb-6">
                استمتع بجميع الميزات المتاحة ضمن باقتك الحالية.
              </p>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-neutral-50 rounded-lg p-3 border border-neutral-100">
                  <div className="text-xs text-neutral-500 font-medium mb-1">دورة الفوترة</div>
                  <div className="text-sm font-semibold text-neutral-900">شهري</div>
                </div>
                <div className="bg-neutral-50 rounded-lg p-3 border border-neutral-100">
                  <div className="text-xs text-neutral-500 font-medium mb-1">تاريخ التجديد القادم</div>
                  <div className="text-sm font-semibold text-neutral-900">
                    {activeSubscription.currentPeriodEnd 
                      ? new Date(activeSubscription.currentPeriodEnd).toLocaleDateString('ar-SA')
                      : 'غير محدد'}
                  </div>
                </div>
              </div>
            </div>

            <div className="md:w-64 border-t md:border-t-0 md:border-r border-neutral-100 pt-6 md:pt-0 pr-0 md:pr-6 flex flex-col justify-center">
              {activeSubscription.status === 'PAST_DUE' && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-md flex items-start gap-2 text-sm mb-4">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <p>الرجاء تحديث طريقة الدفع لتجنب إيقاف الخدمة.</p>
                </div>
              )}
              <button className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2.5 rounded-md font-medium transition-colors mb-2">
                تحديث طريقة الدفع
              </button>
              <button className="w-full bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-50 py-2.5 rounded-md font-medium transition-colors">
                تغيير الباقة
              </button>
            </div>
          </div>
        )}
      </section>

      <section>
        <h2 className="text-lg font-bold text-neutral-900 mb-4 mt-8 flex items-center gap-2">
          <FileText className="w-5 h-5 text-neutral-500" />
          سجل الفواتير
        </h2>

        {invoices.length === 0 ? (
          <div className="text-neutral-500 text-sm bg-white border border-neutral-200 rounded-xl p-8 text-center shadow-sm">
            لا توجد فواتير سابقة.
          </div>
        ) : (
          <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-sm">
            <div className="divide-y divide-neutral-100">
              {invoices.map(invoice => (
                <div key={invoice.id} className="p-4 sm:px-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-neutral-50 transition-colors">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-bold text-neutral-900 font-mono text-sm">
                        {invoice.number}
                      </h3>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        invoice.status === 'PAID' ? 'bg-green-100 text-green-700' :
                        invoice.status === 'OVERDUE' ? 'bg-red-100 text-red-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {invoice.status === 'PAID' ? 'مدفوعة' : 
                         invoice.status === 'OVERDUE' ? 'متأخرة' : 
                         invoice.status === 'PENDING' ? 'قيد الانتظار' : invoice.status}
                      </span>
                    </div>
                    <div className="text-sm text-neutral-500">
                      تاريخ الإصدار: {new Date(invoice.createdAt).toLocaleDateString('ar-SA')}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 shrink-0 w-full sm:w-auto justify-between sm:justify-end">
                    <div className="text-lg font-bold text-neutral-900 dir-ltr text-right">
                      {invoice.total.toString()} <span className="text-sm text-neutral-500">{invoice.currency}</span>
                    </div>
                    
                    <button className="p-2 text-neutral-500 hover:text-purple-600 hover:bg-purple-50 rounded-md transition-colors" title="تحميل الفاتورة" disabled>
                      <Download className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
