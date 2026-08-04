import { PrismaClient } from '@prisma/client'
import { hashPassword } from '../src/modules/auth/application/password-service'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding test users...')

  const passwordHash = await hashPassword('password123')

  // 1. Get ZOOMA Internal Tenant
  let internalTenant = await prisma.tenant.findFirst({ where: { kind: 'INTERNAL' } })
  if (!internalTenant) {
    internalTenant = await prisma.tenant.create({
      data: { name: 'ZOOMA Internal', slug: 'zooma-internal-demo', kind: 'INTERNAL' }
    })
  }

  // 2. Admin User
  const superAdminRole = await prisma.role.findFirst({ where: { name: 'SUPER_ADMIN' } })
  if (!superAdminRole) throw new Error('SUPER_ADMIN role not found. Run standard seed first.')

  const adminEmail = 'admin@zooma.sa'
  let admin = await prisma.user.findUnique({ where: { email: adminEmail } })
  if (!admin) {
    admin = await prisma.user.create({
      data: {
        email: adminEmail,
        name: 'Zooma Admin',
        passwordCredential: { create: { passwordHash } },
        securityState: { create: { emailVerified: true } },
        memberships: {
          create: {
            tenantId: internalTenant.id,
            active: true,
            roles: { create: [{ roleId: superAdminRole.id }] }
          }
        }
      }
    })
    console.log(`Created admin: ${adminEmail} / password123`)
  } else {
    await prisma.passwordCredential.update({
      where: { userId: admin.id },
      data: { passwordHash }
    })
    console.log(`Updated admin: ${adminEmail} / password123`)
  }

  // 3. Designer User
  const opsRole = await prisma.role.findFirst({ where: { name: 'OPERATIONS_MANAGER' } })
  const designerEmail = 'designer@zooma.sa'
  let designer = await prisma.user.findUnique({ where: { email: designerEmail } })
  if (!designer) {
    designer = await prisma.user.create({
      data: {
        email: designerEmail,
        name: 'Zooma Designer',
        passwordCredential: { create: { passwordHash } },
        securityState: { create: { emailVerified: true } },
        memberships: {
          create: {
            tenantId: internalTenant.id,
            active: true,
            roles: opsRole ? { create: [{ roleId: opsRole.id }] } : undefined
          }
        }
      }
    })
    console.log(`Created designer: ${designerEmail} / password123`)
  } else {
    await prisma.passwordCredential.update({
      where: { userId: designer.id },
      data: { passwordHash }
    })
    console.log(`Updated designer: ${designerEmail} / password123`)
  }

  // 4. Regular User
  const userEmail = 'user@zooma.sa'
  let user = await prisma.user.findUnique({ where: { email: userEmail } })
  if (!user) {
    user = await prisma.user.create({
      data: {
        email: userEmail,
        name: 'Test Client',
        passwordCredential: { create: { passwordHash } },
        securityState: { create: { emailVerified: true } },
        memberships: {
          create: {
            tenant: {
              create: {
                name: 'Test Client Corp',
                slug: 'test-client-corp',
                kind: 'CLIENT',
                clientProfiles: { create: { companyName: 'Test Client Corp' } }
              }
            },
            active: true,
            roles: {
              create: [{
                role: {
                  connect: { name: 'CLIENT_OWNER' }
                }
              }]
            }
          }
        }
      }
    })
    console.log(`Created user: ${userEmail} / password123`)
  } else {
    await prisma.passwordCredential.update({
      where: { userId: user.id },
      data: { passwordHash }
    })
    console.log(`Updated user: ${userEmail} / password123`)
  }
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
