import { describe, it, expect, beforeEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { authorize, AuthorizationError } from '@/modules/authorization/application/authorize'
import crypto from 'crypto'
import * as sessionModule from '@/modules/auth/infrastructure/session'
import { vi } from 'vitest'

import { User, Tenant, Role } from '@prisma/client'

describe('RBAC & Authorization', () => {
  let user: User;
  let tenant: Tenant;
  let role: Role;

  beforeEach(async () => {
    tenant = await prisma.tenant.create({
      data: { name: 'Test Tenant', slug: `tenant-${crypto.randomUUID()}` }
    })
    user = await prisma.user.create({
      data: { email: `test-${crypto.randomUUID()}@zooma.local`, name: 'Test User' }
    })
  })

  it('authorize() throws when missing permission', async () => {
    // Mock validateSession to return the created user
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    vi.spyOn(sessionModule, 'validateSession').mockResolvedValue({ user, session: {} as any } as any)

    role = await prisma.role.create({
      data: {
        name: `Guest-${crypto.randomUUID()}`
      }
    })

    await prisma.membership.create({
      data: {
        userId: user.id,
        tenantId: tenant.id,
        roles: {
          create: { roleId: role.id }
        }
      }
    })

    // Expect AuthorizationError because 'admin:access' permission is missing
    await expect(authorize({ permission: 'admin:access', tenantId: tenant.id }))
      .rejects.toThrow(AuthorizationError)
  })

  it('authorize() succeeds when permission is present', async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    vi.spyOn(sessionModule, 'validateSession').mockResolvedValue({ user, session: {} as any } as any)

    const permission = await prisma.permission.upsert({
      where: { action: 'projects:read' },
      update: {},
      create: {
        action: 'projects:read',
      }
    })

    role = await prisma.role.create({
      data: {
        name: `Viewer-${crypto.randomUUID()}`,
        permissions: {
          create: { permissionId: permission.id }
        }
      }
    })

    await prisma.membership.create({
      data: {
        userId: user.id,
        tenantId: tenant.id,
        roles: {
          create: { roleId: role.id }
        }
      }
    })

    const ctx = await authorize({ permission: 'projects:read', tenantId: tenant.id })
    expect(ctx.userId).toBe(user.id)
    expect(ctx.tenantId).toBe(tenant.id)
  })

  it('Removing a role affects subsequent requests', async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    vi.spyOn(sessionModule, 'validateSession').mockResolvedValue({ user, session: {} as any } as any)

    const permission = await prisma.permission.upsert({
      where: { action: 'invoices:read' },
      update: {},
      create: { action: 'invoices:read' }
    })

    role = await prisma.role.create({
      data: {
        name: `Accounting-${crypto.randomUUID()}`,
        permissions: {
          create: { permissionId: permission.id }
        }
      }
    })

    const membership = await prisma.membership.create({
      data: {
        userId: user.id,
        tenantId: tenant.id,
        roles: {
          create: { roleId: role.id }
        }
      }
    })

    // Should succeed initially
    await expect(authorize({ permission: 'invoices:read', tenantId: tenant.id })).resolves.toBeDefined()

    // Remove role from membership
    await prisma.membershipRole.deleteMany({
      where: {
        membershipId: membership.id,
        roleId: role.id
      }
    })

    // Should fail after role removal
    await expect(authorize({ permission: 'invoices:read', tenantId: tenant.id })).rejects.toThrow(AuthorizationError)
  })
})
