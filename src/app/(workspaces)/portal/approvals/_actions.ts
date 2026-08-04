"use server"

import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"
import { revalidatePath } from "next/cache"
import { z } from "zod"

const decisionSchema = z.object({
  requestId: z.string().cuid(),
  decision: z.enum(['APPROVED', 'REJECTED']),
  comments: z.string().optional()
})

export async function submitApprovalDecision(formData: FormData) {
  try {
    const { tenant, user, isOwner, hasPermission } = await requireClientPortalContext()
    
    // Authorization: Owner or specific permission
    if (!hasPermission('approval.decide')) {
      // For Phase 3A: we assume CLIENT_OWNER can do this, and perhaps CLIENT_MEMBER if permitted.
      if (!isOwner) {
        throw new Error('Unauthorized')
      }
    }

    const data = {
      requestId: formData.get('requestId') as string,
      decision: formData.get('decision') as string,
      comments: formData.get('comments') as string,
    }
    
    const parsed = decisionSchema.safeParse(data)
    if (!parsed.success) {
      throw new Error('Invalid request')
    }

    const { requestId, decision, comments } = parsed.data

    if (decision === 'REJECTED' && (!comments || comments.trim() === '')) {
      throw new Error('يجب كتابة ملاحظات عند طلب التعديل')
    }

    // Use transaction to update request, item, and record decision + audit
    await prisma.$transaction(async (tx) => {
      // 1. Fetch request to ensure it belongs to the tenant and is PENDING
      const request = await tx.approvalRequest.findUnique({
        where: { id: requestId },
        include: { contentItem: true }
      })

      if (!request || request.tenantId !== tenant.id) {
        throw new Error('Request not found')
      }

      if (request.status !== 'PENDING') {
        throw new Error('هذا الطلب لم يعد بانتظار الموافقة')
      }

      const newStatus = decision === 'APPROVED' ? 'COMPLETED' : 'REJECTED'
      const newItemStatus = decision === 'APPROVED' ? 'APPROVED' : 'REVIEW' // REVISION requested

      // 2. Update the request
      await tx.approvalRequest.update({
        where: { id: requestId },
        data: { status: newStatus }
      })

      // 3. Update the content item status
      if (request.contentItemId) {
        await tx.contentItem.update({
          where: { id: request.contentItemId },
          data: { status: newItemStatus }
        })
      }

      // 4. Record the decision
      await tx.approvalDecision.create({
        data: {
          requestId,
          deciderId: user.id,
          decision,
          comments: comments ? comments.trim() : null
        }
      })

      // 5. Activity Event
      await tx.activityEvent.create({
        data: {
          type: 'APPROVAL_DECISION',
          metadata: {
            tenantId: tenant.id,
            requestId,
            decision
          }
        }
      })

      // 6. Audit Event
      await tx.auditEvent.create({
        data: {
          eventType: 'APPROVAL_DECISION',
          actorUserId: user.id,
          tenantId: tenant.id,
          resourceType: 'ApprovalRequest',
          resourceId: requestId,
          success: true,
          metadata: { decision }
        }
      })
    })

    revalidatePath('/portal/approvals')
    revalidatePath('/portal/content')
    revalidatePath('/portal')
    return { success: true }
  } catch (error: unknown) {
    console.error('Error submitting approval:', error)
    return { success: false, error: (error instanceof Error ? error.message : String(error)) }
  }
}
