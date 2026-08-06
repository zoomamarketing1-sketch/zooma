import { prisma } from '../../src/lib/db/prisma'
import { hashPassword } from '../../src/modules/auth/application/password-service'

async function main() {
  console.log("Seeding demo users...")
  const passwordHash = await hashPassword('password123')

  // Find the primary INTERNAL tenant (created by seed.ts)
  const internalTenant = await prisma.tenant.findFirst({ where: { kind: 'INTERNAL' } })
  if (!internalTenant) {
    throw new Error("No INTERNAL tenant found! Please run 'npx prisma db seed' first.")
  }

  // Create a CLIENT tenant for the client user
  let clientTenant = await prisma.tenant.findFirst({ where: { kind: 'CLIENT' } })
  if (!clientTenant) {
    clientTenant = await prisma.tenant.create({
      data: {
        name: 'Client Demo Tenant',
        slug: 'client-demo-tenant',
        kind: 'CLIENT'
      }
    })
  }

  // Resolve Canonical Roles
  const superAdminRole = await prisma.role.findFirst({ where: { name: 'SUPER_ADMIN' } })
  const designerRole = await prisma.role.findFirst({ where: { name: 'DESIGNER' } })
  const clientOwnerRole = await prisma.role.findFirst({ where: { name: 'CLIENT_OWNER' } })

  if (!superAdminRole || !designerRole || !clientOwnerRole) {
    throw new Error("Canonical roles (SUPER_ADMIN, DESIGNER, CLIENT_OWNER) not found! Run npx prisma db seed first.")
  }

  const users = [
    {
      email: 'admin@zooma.sa',
      name: 'Admin User',
      tenantId: internalTenant.id,
      roleId: superAdminRole.id
    },
    {
      email: 'designer@zooma.sa',
      name: 'Designer User',
      tenantId: internalTenant.id,
      roleId: designerRole.id
    },
    {
      email: 'user@zooma.sa',
      name: 'Client User',
      tenantId: clientTenant.id,
      roleId: clientOwnerRole.id
    }
  ]

  for (const u of users) {
    // 1. Create or update user
    let user = await prisma.user.findUnique({ where: { email: u.email } })
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: u.email,
          name: u.name,
          passwordCredential: { create: { passwordHash } }
        }
      })
      console.log(`Created User: ${u.email}`)
    } else {
      await prisma.passwordCredential.upsert({
        where: { userId: user.id },
        create: { userId: user.id, passwordHash },
        update: { passwordHash }
      })
      console.log(`Updated User password: ${u.email}`)
    }

    // 2. Create or find membership
    let membership = await prisma.membership.findFirst({
      where: { userId: user.id, tenantId: u.tenantId }
    })
    if (!membership) {
      membership = await prisma.membership.create({
        data: {
          userId: user.id,
          tenantId: u.tenantId,
          active: true
        }
      })
    } else {
      await prisma.membership.update({
        where: { id: membership.id },
        data: { active: true }
      })
    }

    // 3. Link role
    const membershipRole = await prisma.membershipRole.findFirst({
      where: { membershipId: membership.id, roleId: u.roleId }
    })
    if (!membershipRole) {
      await prisma.membershipRole.create({
        data: {
          membershipId: membership.id,
          roleId: u.roleId
        }
      })
    }
  }

  console.log("Demo seed completed successfully!")
}

main().catch(console.error).finally(() => prisma.$disconnect())
