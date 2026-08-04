import { validateSession } from '@/modules/auth/infrastructure/session'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db/prisma'
import { resolveClientIp } from '@/lib/security/ip-resolver'
import { checkActiveBlocks } from '@/modules/security/application/block-service'

export type WorkspaceUser = {
  id: string
  name: string | null
  email: string
  avatarUrl: string | null
}

export type StaffContext = {
  userId: string
  user: WorkspaceUser
  tenantId: string
  membershipId: string
  permissions: string[]
}

export async function requireStaffContext(
  requiredPermission?: string,
  options?: { 
    requireStepUp?: boolean
    requireAssignmentToProjectId?: string
    requireAssignmentToTaskId?: string
  }
): Promise<StaffContext> {
  const result = await validateSession()
  if (!result) {
    redirect('/staff/login?returnTo=/staff')
  }

  const { session, user } = result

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

  let internalTenantId = process.env.ZOOMA_INTERNAL_TENANT_ID
  if (!internalTenantId && process.env.APP_ENV === 'test') {
    const t = await prisma.tenant.findFirst({ where: { kind: 'INTERNAL' } })
    if (t) internalTenantId = t.id
  }
  
  if (!internalTenantId) {
    throw new Error('Startup Configuration Error: ZOOMA_INTERNAL_TENANT_ID is missing.')
  }

  const membership = await prisma.membership.findFirst({
    where: {
      userId: user.id,
      tenantId: internalTenantId,
      active: true,
    },
    include: {
      tenant: true,
      roles: {
        include: {
          role: {
            include: {
              permissions: {
                include: {
                  permission: true,
                },
              },
            },
          },
        },
      },
    },
  })

  if (!membership) {
    redirect('/forbidden')
  }

  if (membership.tenant.kind !== 'INTERNAL') {
    throw new Error('Security Error: The configured internal tenant is not of kind INTERNAL.')
  }

  const roleNames = membership.roles.map((mr) => mr.role.name)
  
  const permissions = new Set<string>()
  for (const mr of membership.roles) {
    for (const rp of mr.role.permissions) {
      permissions.add(rp.permission.action)
    }
  }

  const requiredPerm = requiredPermission || 'staff.workspace.read'
  if (!permissions.has(requiredPerm)) {
    redirect('/forbidden')
  }

  if (options?.requireStepUp) {
    if (!session.mfaAssuranceExpiresAt || session.mfaAssuranceExpiresAt < new Date()) {
      redirect('/admin/mfa/step-up')
    }
  }

  if (options?.requireAssignmentToProjectId || options?.requireAssignmentToTaskId) {
    const whereClause: any = {
      members: {
        some: {
          employeeId: user.id
        }
      }
    }
    if (options.requireAssignmentToProjectId) whereClause.projectId = options.requireAssignmentToProjectId;
    if (options.requireAssignmentToTaskId) whereClause.taskId = options.requireAssignmentToTaskId;

    const assignment = await prisma.workAssignment.findFirst({
      where: whereClause
    });

    if (!assignment) {
      redirect('/forbidden'); // Deny if not assigned
    }
  }

  return {
    userId: user.id,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl || null,
    },
    tenantId: internalTenantId,
    membershipId: membership.id,
    permissions: Array.from(permissions),
  }
}
