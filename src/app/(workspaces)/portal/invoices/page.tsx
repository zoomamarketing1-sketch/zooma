import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { PortalService } from "@/modules/portal/application/portal-service"
import { Receipt } from "lucide-react"

export default async function PortalInvoicesPage() {
  const { tenant } = await requireClientPortalContext()
  const data = await PortalService.getPortalBillingData(tenant.id)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">الفواتير</h1>
          <p className="text-sm text-neutral-500 mt-1">
            عرض وتنزيل فواتيرك السابقة والقادمة
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
        {data.invoices.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="p-4 bg-neutral-100 rounded-full mb-4">
              <Receipt className="w-8 h-8 text-neutral-400" />
            </div>
            <h3 className="text-lg font-medium text-neutral-900 mb-1">لا توجد فواتير</h3>
            <p className="text-neutral-500 text-sm max-w-md">
              لم يتم إصدار أي فواتير لحسابك بعد.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {data.invoices.map((invoice: any) => (
              <div key={invoice.id} className="p-6 hover:bg-neutral-50 transition-colors flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-neutral-100 text-neutral-600 rounded-lg shrink-0">
                    <Receipt className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-neutral-900 mb-1 flex items-center gap-2">
                      فاتورة #{invoice.number}
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                        invoice.status === 'PAID' ? 'bg-green-100 text-green-700' :
                        invoice.status === 'OVERDUE' ? 'bg-red-100 text-red-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {invoice.status}
                      </span>
                    </h3>
                    <div className="text-xs text-neutral-500 flex items-center gap-3">
                      <span>الإجمالي: {invoice.total} {invoice.currency}</span>
                      <span>تاريخ الإصدار: {new Date(invoice.createdAt).toLocaleDateString('ar-SA')}</span>
                      {invoice.dueDate && (
                        <span>تاريخ الاستحقاق: {new Date(invoice.dueDate).toLocaleDateString('ar-SA')}</span>
                      )}
                    </div>
                  </div>
                </div>
                <button className="text-sm text-blue-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100">
                  تنزيل PDF
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
