import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"
import { notFound } from "next/navigation"
import { TicketReplyForm } from "../_components/ticket-reply-form"
import { ArrowRight, UserCircle } from "lucide-react"
import Link from "next/link"

export default async function TicketDetailPage({
  params,
}: {
  params: Promise<{ ticketId: string }>
}) {
  const { tenant, user } = await requireClientPortalContext()
  const { ticketId } = await params

  const ticket = await prisma.ticket.findUnique({
    where: { id: ticketId },
    include: {
      messages: {
        orderBy: { createdAt: 'asc' }
      }
    }
  })

  // Security Rule: Guessed ticket UUID must not reveal whether another tenant's ticket exists
  // Return standard notFound
  if (!ticket || ticket.tenantId !== tenant.id) {
    notFound()
  }

  const priorityLabels: Record<string, string> = {
    'LOW': 'منخفضة',
    'NORMAL': 'عادية',
    'HIGH': 'عالية',
    'URGENT': 'عاجلة جداً'
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/portal/support" className="p-2 bg-white border border-neutral-200 rounded-md text-neutral-600 hover:text-purple-600 hover:border-purple-200 transition-colors">
          <ArrowRight className="w-5 h-5" />
        </Link>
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
            <span className="text-xs text-neutral-500 font-mono">
              #{ticket.id.slice(0, 8).toUpperCase()}
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-neutral-900">{ticket.subject}</h1>
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
        <div className="divide-y divide-neutral-100">
          {ticket.messages.map((msg, _index) => {
            const isMe = msg.senderId === user.id
            // Ideally we would fetch user details to see if sender is Support or Client.
            // For now, if senderId !== currentUser, it's either another client member or ZOOMA Support.
            
            return (
              <div key={msg.id} className={`p-4 md:p-6 ${isMe ? 'bg-white' : 'bg-purple-50/30'}`}>
                <div className="flex items-start gap-4">
                  <div className={`p-2 rounded-full shrink-0 ${isMe ? 'bg-neutral-100 text-neutral-500' : 'bg-purple-100 text-purple-600'}`}>
                    <UserCircle className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <div className="font-semibold text-sm text-neutral-900">
                        {isMe ? 'أنت' : 'فريق الدعم'}
                      </div>
                      <div className="text-xs text-neutral-500">
                        {new Date(msg.createdAt).toLocaleDateString('ar-SA')} - {new Date(msg.createdAt).toLocaleTimeString('ar-SA')}
                      </div>
                    </div>
                    <div className="text-sm text-neutral-700 whitespace-pre-wrap leading-relaxed mt-2">
                      {msg.body}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {ticket.status !== 'CLOSED' ? (
        <TicketReplyForm ticketId={ticket.id} />
      ) : (
        <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-6 text-center shadow-sm mt-6">
          <p className="text-neutral-600 text-sm">هذه التذكرة مغلقة. لا يمكنك إضافة ردود جديدة.</p>
        </div>
      )}
    </div>
  )
}
