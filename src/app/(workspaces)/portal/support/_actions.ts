"use server"

import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"
import { revalidatePath } from "next/cache"
import { z } from "zod"


const ticketSchema = z.object({
  subject: z.string().min(3).max(150),
  priority: z.enum(['LOW', 'NORMAL', 'HIGH', 'URGENT']),
  message: z.string().min(10)
})

export type TicketActionState = { success: boolean; error?: string; ticketId?: string } | null

export async function createTicket(prevState: TicketActionState, formData: FormData) {
  try {
    const { tenant, user } = await requireClientPortalContext()
    
    // Rate Limiting (very basic)
    const recentTickets = await prisma.ticket.count({
      where: {
        tenantId: tenant.id,
        createdAt: {
          gte: new Date(Date.now() - 1000 * 60 * 15)
        }
      }
    })

    if (recentTickets >= 3) {
      return { success: false, error: 'لقد تجاوزت الحد المسموح به لإنشاء التذاكر. يرجى المحاولة لاحقاً.' }
    }

    const data = {
      subject: formData.get('subject') as string,
      priority: formData.get('priority') as string,
      message: formData.get('message') as string,
    }

    const parsed = ticketSchema.safeParse(data)
    if (!parsed.success) {
      return { success: false, error: 'البيانات المدخلة غير صالحة. تأكد من تعبئة جميع الحقول المطلوبة.' }
    }

    const { subject, priority, message } = parsed.data

    let newTicketId = ''

    await prisma.$transaction(async (tx) => {
      const ticket = await tx.ticket.create({
        data: {
          tenantId: tenant.id,
          subject,
          priority,
          status: 'OPEN'
        }
      })
      newTicketId = ticket.id

      await tx.ticketMessage.create({
        data: {
          ticketId: ticket.id,
          senderId: user.id,
          body: message
        }
      })

      await tx.activityEvent.create({
        data: {
          type: 'TICKET_CREATED',
          metadata: {
            tenantId: tenant.id,
            ticketId: ticket.id
          }
        }
      })

      await tx.auditEvent.create({
        data: {
          eventType: 'TICKET_CREATED',
          actorUserId: user.id,
          tenantId: tenant.id,
          resourceType: 'Ticket',
          resourceId: ticket.id,
          success: true
        }
      })
    })

    revalidatePath('/portal/support')
    // Next.js requires redirect outside of try/catch if we want it to actually redirect
    // But since this is used with useActionState, returning success triggers client redirect.
    return { success: true, ticketId: newTicketId }
  } catch (error: unknown) {
    console.error('Error creating ticket:', error)
    return { success: false, error: 'حدث خطأ غير متوقع. يرجى المحاولة لاحقاً.' }
  }
}

export type MessageActionState = { success: boolean; error?: string } | null

export async function addTicketMessage(prevState: MessageActionState, formData: FormData) {
  try {
    const { tenant, user, hasPermission, isOwner } = await requireClientPortalContext()
    
    // For Phase 3A, owner and members with permission can reply.
    if (!isOwner && !hasPermission('ticket.reply')) {
      throw new Error('Unauthorized')
    }

    const ticketId = formData.get('ticketId') as string
    const message = formData.get('message') as string

    if (!ticketId || !message || message.trim().length < 2) {
      throw new Error('الرسالة غير صالحة')
    }

    await prisma.$transaction(async (tx) => {
      const ticket = await tx.ticket.findUnique({
        where: { id: ticketId }
      })

      if (!ticket || ticket.tenantId !== tenant.id) {
        throw new Error('التذكرة غير موجودة')
      }

      if (ticket.status === 'CLOSED') {
        throw new Error('لا يمكن الرد على تذكرة مغلقة')
      }

      await tx.ticketMessage.create({
        data: {
          ticketId,
          senderId: user.id,
          body: message
        }
      })

      // Update ticket status or last update time
      await tx.ticket.update({
        where: { id: ticketId },
        data: { 
          updatedAt: new Date(),
          status: 'OPEN' // Re-open if it was something else like WAITING_FOR_CLIENT
        }
      })
    })

    revalidatePath(`/portal/support/${ticketId}`)
    return { success: true }
  } catch (error: unknown) {
    console.error('Error adding ticket message:', error)
    return { success: false, error: (error instanceof Error ? error.message : String(error)) }
  }
}
