import { PrismaClient } from "@prisma/client"
import { AdminContext } from "@/modules/auth/application/admin-context"
import { prisma } from "@/lib/db/prisma"

export async function getProjectDetails(ctx: AdminContext, projectId: string) {
  // Ensure the user has permission to read projects
  if (!ctx.permissions.has("admin.projects.read")) {
    throw new Error("Unauthorized to read project details")
  }

  const project = await prisma.project.findUnique({
    where: { 
      id: projectId
    },
    include: {
      tenant: {
        include: {
          clientProfiles: true
        }
      },
      members: true,
      briefs: true,
      deliverables: {
        orderBy: {
          createdAt: 'desc'
        }
      }
    }
  })

  if (!project) {
    throw new Error("Project not found")
  }

  // Fetch users for members manually since relation doesn't exist
  const userIds = project.members.map(m => m.userId)
  const users = await prisma.user.findMany({
    where: { id: { in: userIds } }
  })
  
  const projectWithUsers = {
    ...project,
    members: project.members.map(m => ({
      ...m,
      user: users.find(u => u.id === m.userId) || { id: m.userId, name: 'Unknown', email: 'unknown@zooma' }
    }))
  }

  return projectWithUsers
}

export async function updateProjectStatus(ctx: AdminContext, projectId: string, status: string) {
  if (!ctx.permissions.has("admin.projects.write")) {
    throw new Error("Unauthorized to update project")
  }

  await prisma.project.update({
    where: { id: projectId },
    data: { status }
  })

  return { success: true }
}
