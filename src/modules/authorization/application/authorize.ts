import { validateSession } from '@/modules/auth/infrastructure/session'
import { prisma } from '@/lib/db/prisma'

export type AuthorizationContext = {
  userId: string
  tenantId: string
}

export type AuthorizeParams = {
  permission: string
  tenantId: string
  resource?: unknown
}

export class AuthorizationError extends Error {
  constructor(message: string = 'Forbidden') {
    super(message)
    this.name = 'AuthorizationError'
  }
}

export async function requireAuthenticatedContext() {
  const sessionCtx = await validateSession()
  if (!sessionCtx) {
    throw new AuthorizationError('Unauthenticated')
  }
  return sessionCtx
}

export async function authorize(params: AuthorizeParams) {
  const sessionCtx = await requireAuthenticatedContext()
  const userId = sessionCtx.user.id

  // 1. Fetch Membership and verify if it's active in this Tenant
  const membership = await prisma.membership.findUnique({
    where: {
      userId_tenantId: {
        userId,
        tenantId: params.tenantId
      }
    },
    include: {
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

  if (!membership || !membership.active) {
    throw new AuthorizationError('Tenant membership not found or inactive')
  }

  // 2. Check Permissions (Deny by default)
  const hasPermission = membership.roles.some((mr) => 
    mr.role.permissions.some((rp) => rp.permission.action === params.permission)
  )

  if (!hasPermission) {
    throw new AuthorizationError(`Missing required permission: ${params.permission}`)
  }

  // NOTE: For SUPER_ADMIN cross-tenant access, we would implement a separate
  // explicitly privileged path/service, not an override here.

  return {
    userId,
    tenantId: params.tenantId,
    membership
  }
}
