import { PrismaClient } from "@prisma/client"
import { AdminContext } from "@/modules/auth/application/admin-context"
import { prisma } from "@/lib/db/prisma"

export async function getClientDetails(ctx: AdminContext, clientId: string) {
  // Ensure the user has permission to read clients
  if (!ctx.permissions.has("admin.clients.read")) {
    throw new Error("Unauthorized to read client details")
  }

  const client = await prisma.tenant.findUnique({
    where: { 
      id: clientId,
      kind: "CLIENT"
    },
    include: {
      clientProfiles: true,
      subscriptions: {
        include: {
          plan: true
        },
        orderBy: {
          createdAt: 'desc'
        }
      },
      projects: {
        orderBy: {
          updatedAt: 'desc'
        },
        take: 5
      },
      memberships: {
        include: {
          user: true,
          roles: {
            include: {
              role: true
            }
          }
        }
      },
      invoices: {
        orderBy: {
          createdAt: 'desc'
        },
        take: 5
      },
      tickets: {
        orderBy: {
          createdAt: 'desc'
        },
        take: 5
      }
    }
  })

  if (!client) {
    throw new Error("Client not found")
  }

  return client
}

export async function updateClientProfile(ctx: AdminContext, clientId: string, data: any) {
  if (!ctx.permissions.has("admin.clients.write")) {
    throw new Error("Unauthorized to update client details")
  }

  // Update logic to be expanded
  const profile = await prisma.clientProfile.findFirst({
    where: { tenantId: clientId }
  })

  if (profile) {
    await prisma.clientProfile.update({
      where: { id: profile.id },
      data: {
        companyName: data.companyName,
        industry: data.industry,
        taxId: data.taxId
      }
    })
  } else {
    await prisma.clientProfile.create({
      data: {
        tenantId: clientId,
        companyName: data.companyName,
        industry: data.industry,
        taxId: data.taxId
      }
    })
  }

  return { success: true }
}
