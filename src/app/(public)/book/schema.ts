import { z } from "zod"

export const bookingSchema = z.object({
  name: z.string().min(2, "الاسم يجب أن يكون حرفين على الأقل").max(100),
  businessName: z.string().min(2, "اسم المشروع يجب أن يكون حرفين على الأقل").max(100),
  phone: z.string().regex(/^[0-9+]+$/, "رقم الجوال غير صحيح").min(8).max(20),
  email: z.string().email("البريد الإلكتروني غير صحيح").max(150),
  challenge: z.string().min(10, "يرجى كتابة تفاصيل بسيطة عن التحدي الذي تواجهه").max(1000),
  category: z.string().min(1, "يرجى اختيار تصنيف لمشروعك"),
  // Honeypot field - must remain empty
  _website_url: z.string().max(0, "Invalid submission")
})

export type BookingFormData = z.infer<typeof bookingSchema>
