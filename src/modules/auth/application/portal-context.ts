import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db/prisma'
import { validateSession } from '../infrastructure/session'
import { resolveClientIp } from '@/lib/security/ip-resolver'
import { checkActiveBlocks } from '@/modules/security/application/block-service'

export type WorkspaceUser = {
  id: string
  name: string | null
  email: string
  avatarUrl: string | null
}

export async function requireClientPortalContext() {
  const sessionData = await validateSession()
  
  if (!sessionData) {
    redirect('/login?returnTo=/portal')
  }

  const { user, session } = sessionData

  // Global Site Block check
  const ipContext = await resolveClientIp()
  if (ipContext.ipHash) {
    const siteBlocks = await checkActiveBlocks('IP_DIGEST', ipContext.ipHash, 'SITE_ACCESS')
    if (siteBlocks.length > 0) {
      redirect('/blocked')
    }
  }

  const userBlocks = await checkActiveBlocks('USER', user.id, 'SITE_ACCESS')
  if (userBlocks.length > 0) {
    redirect('/blocked')
  }

  // For Phase 3A: we assume a user has one primary client membership for the portal.
  // We look for any active membership that has a CLIENT_OWNER or CLIENT_MEMBER role.
  const membership = await prisma.membership.findFirst({
    where: {
      userId: user.id,
      active: true,
      roles: {
        some: {
          role: {
            name: { in: ['CLIENT_OWNER', 'CLIENT_MEMBER'] }
          }
        }
      }
    },
    include: {
      tenant: true,
      roles: {
        include: {
          role: {
            include: {
              permissions: {
                include: {
                  permission: true
                }
              }
            }
          }
        }
      }
    }
  })

  if (!membership) {
    // If they are an internal user without a client portal membership, maybe redirect them to admin?
    // But for Client Portal explicitly, they must have a client role.
    redirect('/forbidden')
  }

  const isOwner = membership.roles.some(r => r.role.name === 'CLIENT_OWNER')
  const permissions = Array.from(
    new Set(
      membership.roles.flatMap(r => 
        r.role.permissions.map(p => p.permission.action)
      )
    )
  )

  return {
    userId: user.id,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      avatarUrl: (user as any).avatarUrl || null,
    },
    session,
    tenant: membership.tenant,
    membership,
    isOwner,
    permissions,
    
    // Helper to check permission inside server actions or server components
    hasPermission: (action: string) => isOwner || permissions.includes(action)
  }
}
