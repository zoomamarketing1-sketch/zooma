"use server"

import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"
import { revalidatePath } from "next/cache"
import { z } from "zod"

const requestSchema = z.object({
  category: z.enum(['WEBSITE_CHANGE', 'NEW_PAGE', 'CONTENT_UPDATE', 'DESIGN_REQUEST', 'TECHNICAL', 'OTHER']),
  title: z.string().min(3).max(100),
  description: z.string().min(10),
  // fileId: z.string().optional() // To be connected later
})

export async function submitServiceRequest(prevState: unknown, formData: FormData) {
  try {
    const { tenant, user } = await requireClientPortalContext()
    
    // Rate Limiting (very basic)
    const recentRequests = await prisma.serviceRequest.count({
      where: {
        tenantId: tenant.id,
        createdAt: {
          gte: new Date(Date.now() - 1000 * 60 * 15) // last 15 mins
        }
      }
    })

    if (recentRequests >= 5) {
      return { success: false, error: 'لقد تجاوزت الحد المسموح به للطلبات. يرجى المحاولة لاحقاً.' }
    }

    const data = {
      category: formData.get('category') as string,
      title: formData.get('title') as string,
      description: formData.get('description') as string,
    }

    const parsed = requestSchema.safeParse(data)
    if (!parsed.success) {
      return { success: false, error: 'البيانات المدخلة غير صالحة. تأكد من تعبئة جميع الحقول المطلوبة.' }
    }

    const { category, title, description } = parsed.data

    await prisma.$transaction(async (tx) => {
      const request = await tx.serviceRequest.create({
        data: {
          tenantId: tenant.id,
          category,
          title,
          description,
          status: 'NEW'
        }
      })

      await tx.activityEvent.create({
        data: {
          type: 'SERVICE_REQUEST_CREATED',
          metadata: {
            tenantId: tenant.id,
            requestId: request.id,
            category
          }
        }
      })

      await tx.auditEvent.create({
        data: {
          eventType: 'SERVICE_REQUEST_CREATED',
          actorUserId: user.id,
          tenantId: tenant.id,
          resourceType: 'ServiceRequest',
          resourceId: request.id,
          success: true
        }
      })
    })

    revalidatePath('/portal/service-requests')
    revalidatePath('/portal')
    return { success: true }
  } catch (error: unknown) {
    console.error('Error submitting service request:', error)
    return { success: false, error: 'حدث خطأ غير متوقع. يرجى المحاولة لاحقاً.' }
  }
}
