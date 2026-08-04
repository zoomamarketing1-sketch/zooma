import { prisma } from '../../src/lib/db/prisma'
import { hashPassword } from '../../src/modules/auth/application/password-service'

async function main() {
  console.log("Seeding test users...")
  const passwordHash = await hashPassword('password123')
  
  const tenantId = process.env.ZOOMA_INTERNAL_TENANT_ID || 'cmsdvfp2q001zvb80w7bfzdw3'

  let tenant = await prisma.tenant.findUnique({ where: { id: tenantId } })
  if (!tenant) {
    tenant = await prisma.tenant.create({
      data: {
        id: tenantId,
        name: 'Zooma Internal',
        slug: 'zooma-internal',
      }
    })
    console.log(`Created Tenant: ${tenant.name}`)
  }

  const roleNames = ['ADMIN', 'DESIGNER', 'CLIENT']
  const roles: Record<string, string> = {}
  
  for (const rName of roleNames) {
    let r = await prisma.role.findUnique({ where: { name: rName } })
    if (!r) {
      r = await prisma.role.create({ data: { name: rName } })
    }
    roles[rName] = r.id
  }

  const users = [
    { email: 'admin@zooma.sa', role: 'ADMIN', name: 'Admin User' },
    { email: 'designer@zooma.sa', role: 'DESIGNER', name: 'Designer User' },
    { email: 'user@zooma.sa', role: 'CLIENT', name: 'Client User' }
  ]

  for (const u of users) {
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
      await prisma.passwordCredential.update({
        where: { userId: user.id },
        data: { passwordHash }
      })
      console.log(`Updated User: ${u.email}`)
    }

    let membership = await prisma.membership.findUnique({
      where: { userId_tenantId: { userId: user.id, tenantId: tenant.id } }
    })
    if (!membership) {
      membership = await prisma.membership.create({
        data: {
          userId: user.id,
          tenantId: tenant.id
        }
      })
    }

    const membershipRole = await prisma.membershipRole.findFirst({
      where: { membershipId: membership.id, roleId: roles[u.role] }
    })
    if (!membershipRole) {
      await prisma.membershipRole.create({
        data: {
          membershipId: membership.id,
          roleId: roles[u.role]
        }
      })
    }
  }
  
  console.log("Seed completed.")
}

main().catch(console.error).finally(() => prisma.$disconnect())
