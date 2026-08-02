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
  const rateLimitResult = await rateLimiter.check({ key: ip + "_booking", limit: 5, windowMs: 3600000 }) // 5 requests per hour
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

    // Persist real lead
    const newLead = await prisma.lead.create({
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
    await prisma.auditEvent.create({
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

    return {
      success: true,
      message: "تم استلام طلبك بنجاح. سنتواصل معك قريباً لتحديد موعد المكالمة."
    }
  } catch (error) {
    console.error("Booking Form Error:", error)
    return {
      success: false,
      message: "حدث خطأ أثناء معالجة الطلب. يرجى المحاولة لاحقاً."
    }
  }
}
