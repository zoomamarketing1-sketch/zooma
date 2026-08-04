import { LoginWorkspace } from '../domain/login-workspace';
import { prisma } from '@/lib/db/prisma';

export async function checkWorkspacePolicy(
  userId: string,
  workspace: LoginWorkspace
): Promise<{ allowed: boolean; mfaRequired: boolean; reason?: string }> {
  // Check active status
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.status !== 'ACTIVE') {
    return { allowed: false, mfaRequired: false, reason: 'USER_INACTIVE' };
  }

  // Get internal tenant ID for STAFF, ADMIN, SALES
  let internalTenantId = process.env.ZOOMA_INTERNAL_TENANT_ID;
  if (!internalTenantId && process.env.APP_ENV === 'test') {
    const t = await prisma.tenant.findFirst({ where: { kind: 'INTERNAL' } });
    if (t) internalTenantId = t.id;
  }

  if (workspace === 'CLIENT') {
    const membership = await prisma.membership.findFirst({
      where: {
        userId,
        active: true,
        roles: {
          some: {
            role: { name: { in: ['CLIENT_OWNER', 'CLIENT_MEMBER'] } }
          }
        }
      },
      include: { roles: { include: { role: true } } }
    });

    if (!membership) {
      return { allowed: false, mfaRequired: false, reason: 'INVALID_WORKSPACE' };
    }

    const isOwner = membership.roles.some(r => r.role.name === 'CLIENT_OWNER');
    // For Client Portal, MFA is optional for MEMBER, but required for OWNER.
    // However, the prompt says "Optional for MEMBER, required for OWNER".
    return { allowed: true, mfaRequired: isOwner };
  }

  if (workspace === 'ADMIN') {
    if (!internalTenantId) return { allowed: false, mfaRequired: false, reason: 'MISSING_PERMISSIONS' };
    const membership = await prisma.membership.findFirst({
      where: { userId, tenantId: internalTenantId, active: true },
      include: { roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } }
    });
    if (!membership) return { allowed: false, mfaRequired: false, reason: 'INVALID_WORKSPACE' };

    const hasPerm = membership.roles.some(r => r.role.permissions.some(p => p.permission.action === 'admin.dashboard.read'));
    if (!hasPerm) return { allowed: false, mfaRequired: false, reason: 'MISSING_PERMISSIONS' };

    return { allowed: true, mfaRequired: true };
  }

  if (workspace === 'STAFF') {
    if (!internalTenantId) return { allowed: false, mfaRequired: false, reason: 'MISSING_PERMISSIONS' };
    const membership = await prisma.membership.findFirst({
      where: { userId, tenantId: internalTenantId, active: true },
      include: { roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } }
    });
    if (!membership) return { allowed: false, mfaRequired: false, reason: 'INVALID_WORKSPACE' };

    const hasPerm = membership.roles.some(r => r.role.permissions.some(p => p.permission.action === 'staff.workspace.read' || p.permission.action === 'admin.dashboard.read'));
    if (!hasPerm) return { allowed: false, mfaRequired: false, reason: 'MISSING_PERMISSIONS' };

    return { allowed: true, mfaRequired: true };
  }

  if (workspace === 'SALES') {
    if (!internalTenantId) return { allowed: false, mfaRequired: false, reason: 'MISSING_PERMISSIONS' };
    const membership = await prisma.membership.findFirst({
      where: { userId, tenantId: internalTenantId, active: true },
      include: { roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } }
    });
    if (!membership) return { allowed: false, mfaRequired: false, reason: 'INVALID_WORKSPACE' };

    const hasPerm = membership.roles.some(r => r.role.permissions.some(p => p.permission.action === 'sales.workspace.read' || p.permission.action === 'admin.dashboard.read'));
    if (!hasPerm) return { allowed: false, mfaRequired: false, reason: 'MISSING_PERMISSIONS' };

    return { allowed: true, mfaRequired: true };
  }

  return { allowed: false, mfaRequired: false };
}
