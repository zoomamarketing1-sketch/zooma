"use server"

import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { updateClientProfile } from "@/modules/clients/application/client-service"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

export async function updateClientAction(clientId: string, formData: FormData) {
  const ctx = await requireAdminContext({ permission: 'admin.clients.write' })
  
  const companyName = formData.get("companyName") as string
  const industry = formData.get("industry") as string
  const taxId = formData.get("taxId") as string
  
  await updateClientProfile(ctx, clientId, {
    companyName,
    industry,
    taxId
  })
  
  revalidatePath(`/admin/clients/${clientId}`)
  
  return { success: true }
}
