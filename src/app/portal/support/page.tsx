import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"
import { TicketForm } from "./_components/ticket-form"
import { HeadphonesIcon, Calendar, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default async function SupportTicketsPage() {
  const { tenant } = await requireClientPortalContext()

  const tickets = await prisma.ticket.findMany({
    where: { tenantId: tenant.id },
    include: {
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1
      }
    },
    orderBy: { updatedAt: 'desc' }
  })

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-neutral-900">الدعم الفني</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Column */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-sm sticky top-6">
            <h2 className="text-lg font-bold text-neutral-900 mb-6">فتح تذكرة جديدة</h2>
            <TicketForm />
          </div>
        </div>

        {/* History Column */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-lg font-bold text-neutral-900">سجل التذاكر</h2>
          
          {tickets.length === 0 ? (
            <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center shadow-sm">
              <HeadphonesIcon className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
              <div className="text-neutral-500">لا توجد تذاكر دعم فني سابقة.</div>
            </div>
          ) : (
            <div className="space-y-4">
              {tickets.map(ticket => {
                const priorityLabels: Record<string, string> = {
                  'LOW': 'منخفضة',
                  'NORMAL': 'عادية',
                  'HIGH': 'عالية',
                  'URGENT': 'عاجلة جداً'
                }

                return (
                  <Link href={`/portal/support/${ticket.id}`} key={ticket.id} className="block group">
                    <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-sm group-hover:border-purple-300 transition-colors">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                              ticket.status === 'CLOSED' ? 'bg-neutral-100 text-neutral-700' :
                              ticket.status === 'WAITING_FOR_CLIENT' ? 'bg-amber-100 text-amber-700' :
                              'bg-green-100 text-green-700'
                            }`}>
                              {ticket.status === 'OPEN' ? 'مفتوحة' : 
                               ticket.status === 'CLOSED' ? 'مغلقة' : 
                               ticket.status === 'WAITING_FOR_CLIENT' ? 'بانتظار ردك' : ticket.status}
                            </span>
                            <span className="text-xs font-semibold text-neutral-600 bg-neutral-100 px-2.5 py-0.5 rounded-full">
                              أهمية {priorityLabels[ticket.priority] || ticket.priority}
                            </span>
                          </div>
                          <h3 className="font-bold text-neutral-900 text-lg mt-2 group-hover:text-purple-700 transition-colors">
                            {ticket.subject}
                          </h3>
                        </div>
                        <div className="flex flex-col items-end shrink-0 gap-2">
                          <div className="text-xs text-neutral-500 flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(ticket.updatedAt).toLocaleDateString('ar-SA')}
                          </div>
                          <div className="text-sm font-medium text-purple-600 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            عرض التفاصيل <ArrowLeft className="w-4 h-4" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
