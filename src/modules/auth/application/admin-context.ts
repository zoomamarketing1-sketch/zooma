import { validateSession } from '@/modules/auth/infrastructure/session';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db/prisma';
import { resolveClientIp } from '@/lib/security/ip-resolver';
import { checkActiveBlocks } from '@/modules/security/application/block-service';

export type WorkspaceUser = {
  id: string
  name: string | null
  email: string
  avatarUrl: string | null
}

export type AdminContext = {
  userId: string;
  user: WorkspaceUser;
  sessionId: string;
  internalTenantId: string;
  internalMembershipId: string;
  roleNames: string[];
  permissions: Set<string>;
  hasPermission: (action: string) => boolean;
};

export async function requireAdminContext(options?: { 
  permission?: string
  requireStepUp?: boolean 
}): Promise<AdminContext> {
  const result = await validateSession();
  if (!result) {
    redirect('/admin/login?returnTo=/admin');
  }

  const { session, user } = result;

  // Global Site/Admin Block check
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

  let internalTenantId = process.env.ZOOMA_INTERNAL_TENANT_ID;
  if (process.env.APP_ENV === 'test' || !internalTenantId) {
    const t = await prisma.tenant.findFirst({ where: { kind: 'INTERNAL' } });
    if (t) internalTenantId = t.id;
  }
  
  if (!internalTenantId) {
    throw new Error('Startup Configuration Error: ZOOMA_INTERNAL_TENANT_ID is missing.');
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
  });

  if (!membership) {
    redirect('/forbidden');
  }

  if (membership.tenant.kind !== 'INTERNAL') {
    throw new Error('Security Error: The configured internal tenant is not of kind INTERNAL.');
  }

  const roleNames = membership.roles.map((mr) => mr.role.name);
  
  const permissions = new Set<string>();
  for (const mr of membership.roles) {
    for (const rp of mr.role.permissions) {
      permissions.add(rp.permission.action);
    }
  }

  if (options?.permission && !permissions.has(options.permission)) {
    redirect('/forbidden');
  }

  // Step-up Auth Verification
  if (options?.requireStepUp) {
    const hasAssurance = session.mfaAssuranceExpiresAt && session.mfaAssuranceExpiresAt > new Date();
    if (!hasAssurance) {
      // Encode current URL so they can return after step-up
      // Note: In server actions, this will throw a redirect which Next.js catches
      redirect('/admin/mfa/step-up?returnTo=action');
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
    sessionId: session.id,
    internalTenantId,
    internalMembershipId: membership.id,
    roleNames,
    permissions,
    hasPermission: (action: string) => permissions.has(action),
  };
}
