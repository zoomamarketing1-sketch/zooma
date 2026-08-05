"use server"

import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { updateProjectStatus } from "@/modules/projects/application/project-service"
import { revalidatePath } from "next/cache"

export async function updateProjectAction(projectId: string, formData: FormData) {
  const ctx = await requireAdminContext({ permission: 'admin.projects.write' })
  
  const status = formData.get("status") as string
  
  await updateProjectStatus(ctx, projectId, status)
  
  revalidatePath(`/admin/projects/${projectId}`)
  
  return { success: true }
}
