"use server"

import { bookingSchema } from "./schema"
import { prisma } from "@/lib/db/prisma"
import { createRateLimiter } from "@/lib/security/rate-limit"
import { headers } from "next/headers"
import crypto from "crypto"
import { ServerEnv } from "@/lib/env/server-env"

export type FormState = {
  success: boolean
  message: string
  errors?: Record<string, string[]>
}

export async function submitBooking(prevState: FormState, formData: FormData): Promise<FormState> {
  try {
    const rawData = {
      name: formData.get("name"),
      businessName: formData.get("businessName"),
      phone: formData.get("phone"),
      email: formData.get("email"),
      challenge: formData.get("challenge"),
      category: formData.get("category"),
      _website_url: formData.get("_website_url") || "", // Honeypot
    }

    if (rawData._website_url !== "") {
      return { success: false, message: "حدث خطأ غير متوقع. يرجى المحاولة لاحقاً." }
    }

    const headersList = await headers()
    const ip = headersList.get("x-forwarded-for") || "unknown-ip"
    const rateLimiter = createRateLimiter()
    const rateLimitResult = await rateLimiter.check({ key: ip + "_booking", limit: 5, windowMs: 3600000 })
    
    if (!rateLimitResult.allowed) {
      return { success: false, message: "لقد تجاوزت الحد المسموح به من الطلبات. يرجى المحاولة لاحقاً." }
    }

    const validatedFields = bookingSchema.safeParse(rawData)

    if (!validatedFields.success) {
      return {
        success: false,
        message: "يرجى التحقق من المدخلات",
        errors: validatedFields.error.flatten().fieldErrors,
      }
    }

    const internalTenantId = (ServerEnv as any).ZOOMA_INTERNAL_TENANT_ID || process.env.ZOOMA_INTERNAL_TENANT_ID
    if (!internalTenantId) {
      console.error("SYSTEM_CONFIGURATION_ERROR: Missing ZOOMA_INTERNAL_TENANT_ID")
      return { success: false, message: "حدث خطأ غير متوقع. يرجى المحاولة لاحقاً." }
    }

    // Generate payload hash and idempotency key
    const payloadString = JSON.stringify(validatedFields.data)
    const payloadHash = crypto.createHash('sha256').update(payloadString).digest('hex')
    const pepper = ServerEnv.RATE_LIMIT_KEY_PEPPER || 'default_insecure_pepper'
    
    // Use email + IP + payloadHash as the idempotency base if no client key is provided
    const idempotencyBase = `${ip}:${validatedFields.data.email}:${payloadHash}`
    const keyHash = crypto.createHmac('sha256', pepper).update(idempotencyBase).digest('hex')

    const existing = await prisma.publicSubmissionIdempotency.findUnique({
      where: {
        operation_keyHash: {
          operation: 'PUBLIC_BOOKING',
          keyHash
        }
      }
    })

    if (existing) {
      if (existing.status === 'COMPLETED') {
        return JSON.parse(existing.responseSnapshot || '{"success":true,"message":"تم استلام طلبك بنجاح. سنتواصل معك قريباً لتحديد موعد المكالمة."}')
      } else {
        return { success: false, message: "جاري معالجة طلبك حالياً. يرجى الانتظار." }
      }
    }

    const response = await prisma.$transaction(async (tx) => {
      await tx.publicSubmissionIdempotency.create({
        data: {
          operation: 'PUBLIC_BOOKING',
          keyHash,
          payloadHash,
          status: 'IN_PROGRESS',
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 1 day
        }
      })

      const newLead = await tx.lead.create({
        data: {
          tenantId: internalTenantId,
          firstName: validatedFields.data.name,
          lastName: "",
          email: validatedFields.data.email,
          phone: validatedFields.data.phone,
          companyName: validatedFields.data.businessName,
          status: "NEW",
          source: "PUBLIC_BOOKING_FORM",
          notes: `Category: ${validatedFields.data.category}\nChallenge: ${validatedFields.data.challenge}`
        }
      })

      await tx.auditEvent.create({
        data: {
          eventType: "LEAD_CREATED",
          actorUserId: null,
          tenantId: internalTenantId,
          resourceType: "Lead",
          resourceId: newLead.id,
          ipAddress: ip,
          metadata: { source: "PUBLIC_BOOKING_FORM", email: validatedFields.data.email }
        }
      })

      const successResponse = {
        success: true,
        message: "تم استلام طلبك بنجاح. سنتواصل معك قريباً لتحديد موعد المكالمة."
      }

      await tx.publicSubmissionIdempotency.update({
        where: {
          operation_keyHash: { operation: 'PUBLIC_BOOKING', keyHash }
        },
        data: {
          status: 'COMPLETED',
          resourceId: newLead.id,
          completedAt: new Date(),
          responseSnapshot: JSON.stringify(successResponse)
        }
      })

      return successResponse
    })

    return response
  } catch (error: unknown) {
    const correlationId = crypto.randomUUID()
    console.error(`[Book-Action] Error [${correlationId}]:`, error instanceof Error ? error.message : String(error))
    return {
      success: false,
      message: `حدث خطأ أثناء معالجة الطلب. يرجى المحاولة لاحقاً. رمز التتبع: ${correlationId}`
    }
  }
}
