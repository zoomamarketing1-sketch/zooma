"use server"

import { bookingSchema } from "./schema"

import { prisma } from "@/lib/db/prisma"
import { rateLimiter } from "@/lib/security/rate-limit"
import { headers } from "next/headers"

export type FormState = {
  success: boolean
  message: string
  errors?: Record<string, string[]>
}

export async function submitBooking(prevState: FormState, formData: FormData): Promise<FormState> {
  // 1. Extract and validate
  const rawData = {
    name: formData.get("name"),
    businessName: formData.get("businessName"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    challenge: formData.get("challenge"),
    category: formData.get("category"),
    _website_url: formData.get("_website_url") || "", // Honeypot
  }

  // 2. Strict Server-Side Honeypot check
  if (rawData._website_url !== "") {
    // Silently reject bots without revealing detection
    return { success: false, message: "حدث خطأ غير متوقع. يرجى المحاولة لاحقاً." }
  }

  // 3. Rate limiting
  const headersList = await headers()
  const ip = headersList.get("x-forwarded-for") || "unknown-ip"
  try {
    const rateLimitResult = await rateLimiter.check({ key: ip + "_booking", limit: 5, windowMs: 3600000 }) // 5 requests per hour
    if (!rateLimitResult.allowed) {
      return { success: false, message: "لقد تجاوزت الحد المسموح به من الطلبات. يرجى المحاولة لاحقاً." }
    }
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : String(error)
    if (errMessage.includes("RATE_LIMIT_PROVIDER_ERROR") || errMessage.includes("PRODUCTION_CONFIGURATION_ERROR")) {
      const correlationId = crypto.randomUUID()
      console.error(`[Server Diagnostic] [CorrelationID: ${correlationId}] Route: /book, Operation: submitBooking, Error: ${errMessage}, Timestamp: ${new Date().toISOString()}`)
      return { success: false, message: `تعذر إكمال الطلب حالياً. رمز التتبع: ${correlationId}` }
    }
    throw error
  }

  const validatedFields = bookingSchema.safeParse(rawData)

  if (!validatedFields.success) {
    return {
      success: false,
      message: "يرجى التحقق من المدخلات",
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  // 4. Persistence: Resolve ZOOMA internal tenant and create Lead
  try {
    // Find the internal tenant (ZOOMA itself) or fallback safely
    let zoomaTenant = await prisma.tenant.findFirst({
      where: { slug: "zooma" }
    })

    if (!zoomaTenant) {
      zoomaTenant = await prisma.tenant.create({
        data: { name: "ZOOMA", slug: "zooma" }
      })
    }

    // Persist real lead, audit event, and outbox event in a single transaction
    await prisma.$transaction(async (tx) => {
      const newLead = await tx.lead.create({
        data: {
          tenantId: zoomaTenant.id,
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

      // Log audit event
      await tx.auditEvent.create({
        data: {
          eventType: "LEAD_CREATED",
          actorUserId: null, // Public action
          tenantId: zoomaTenant.id,
          resourceType: "Lead",
          resourceId: newLead.id,
          ipAddress: ip,
          metadata: { source: "PUBLIC_BOOKING_FORM", email: validatedFields.data.email }
        }
      })

      // Create OutboxEvent to send email to admin or user later
      await tx.outboxEvent.create({
        data: {
          eventType: "SEND_EMAIL",
          aggregateId: newLead.id,
          payload: {
            to: "hello@zooma.local", // Internal notification email
            subject: `طلب استشارة جديد من ${validatedFields.data.name}`,
            text: `تفاصيل الطلب:\nالاسم: ${validatedFields.data.name}\nالبريد: ${validatedFields.data.email}\nرقم الهاتف: ${validatedFields.data.phone}\nالشركة: ${validatedFields.data.businessName}\nالتصنيف: ${validatedFields.data.category}\n\nالتحدي/الهدف:\n${validatedFields.data.challenge}`
          },
          status: "PENDING"
        }
      })
    })

    return {
      success: true,
      message: "تم استلام طلبك بنجاح. سنتواصل معك قريباً لتحديد موعد المكالمة."
    }
  } catch (error: unknown) {
    const correlationId = crypto.randomUUID()
    console.error(`[Server Diagnostic] [CorrelationID: ${correlationId}] Route: /book, Operation: submitBooking, Unexpected Error, Timestamp: ${new Date().toISOString()}`, error)
    return {
      success: false,
      message: `حدث خطأ أثناء معالجة الطلب. رمز التتبع: ${correlationId}`
    }
  }
}
