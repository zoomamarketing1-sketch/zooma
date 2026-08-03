import { prisma } from '@/lib/db/prisma'
import { validateReturnTo } from '@/lib/security/safe-return-to'

type Permission = { action: string }
type RolePermission = { permission: Permission }
type Role = { permissions: RolePermission[] }
type MembershipRole = { role: Role }
type Tenant = { kind: string }
type Membership = { tenant: Tenant, roles: MembershipRole[] }

export async function authorizeReturnDestination(
  pathname: string,
  memberships: Membership[]
): Promise<boolean> {
  const hasPerm = (permAction: string) => {
    return memberships.some(m => 
      m.roles.some((mr) => 
        mr.role.permissions.some((rp) => rp.permission.action === permAction)
      )
    )
  }

  const hasClientMembership = () => {
    return memberships.some(m => m.tenant.kind === 'CLIENT')
  }

  // Segment-aware checking
  // /admin/security -> admin.security.read
  if (pathname.startsWith('/admin/security')) {
    return hasPerm('admin.security.read')
  }
  
  // /admin/work -> portfolio.read
  if (pathname.startsWith('/admin/work')) {
    return hasPerm('portfolio.read')
  }

  // /admin (general) -> admin.dashboard.read
  if (pathname.startsWith('/admin')) {
    return hasPerm('admin.dashboard.read')
  }

  // /staff/design -> design.workspace.read
  if (pathname.startsWith('/staff/design')) {
    return hasPerm('design.workspace.read')
  }

  // /staff (general) -> staff.workspace.read
  if (pathname.startsWith('/staff')) {
    return hasPerm('staff.workspace.read')
  }

  // /sales -> sales.workspace.read
  if (pathname.startsWith('/sales')) {
    return hasPerm('sales.workspace.read') || hasPerm('sales.leads.read')
  }

  // /portal -> CLIENT
  if (pathname.startsWith('/portal')) {
    return hasClientMembership()
  }

  return false
}

export async function resolvePostLoginDestination(userId: string, returnTo?: string | null): Promise<string> {
  const memberships = await prisma.membership.findMany({
    where: {
      userId,
      active: true,
      tenant: { id: { not: '' } }
    },
    include: {
      tenant: true,
      roles: {
        include: {
          role: {
            include: {
              permissions: { include: { permission: true } }
            }
          }
        }
      }
    }
  })

  if (memberships.length === 0) {
    return '/forbidden'
  }

  // Safe Return-To
  if (returnTo) {
    const safePath = validateReturnTo(returnTo)
    if (safePath) {
      const isAuthorized = await authorizeReturnDestination(safePath, memberships)
      if (isAuthorized) {
        return safePath
      }
    }
  }

  const internalMemberships = memberships.filter(m => m.tenant.kind === 'INTERNAL')
  const clientMemberships = memberships.filter(m => m.tenant.kind === 'CLIENT')

  const hasPerm = (membership: typeof memberships[0], permAction: string) => {
    return membership.roles.some(mr => mr.role.permissions.some(rp => rp.permission.action === permAction))
  }

  // Evaluate Internal Priorities
  for (const m of internalMemberships) {
    if (hasPerm(m, 'admin.dashboard.read')) return '/admin'
    if (hasPerm(m, 'sales.workspace.read') || hasPerm(m, 'sales.leads.read')) return '/sales'
    if (hasPerm(m, 'design.workspace.read')) return '/staff/design'
    if (hasPerm(m, 'staff.workspace.read')) return '/staff'
  }

  // Evaluate Client Portal Priority
  if (clientMemberships.length > 0) {
    return '/portal'
  }

  return '/forbidden'
}
