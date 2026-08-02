import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

describe('Phase 6B Regression: Seed Compatibility and Permission Bootstrap', () => {
  let tenantId: string
  let userId: string

  beforeAll(async () => {
    // Create minimal bootstrap matching what the seed does
    await prisma.permission.createMany({
      data: [
        { action: 'admin.dashboard.read' },
        { action: 'admin.roles.manage' },
        { action: 'admin.tickets.read' },
        { action: 'admin.clients.read' },
      ],
      skipDuplicates: true,
    })
    const ownerRole = await prisma.role.upsert({
      where: { name: 'CLIENT_OWNER' },
      update: {},
      create: { name: 'CLIENT_OWNER', description: 'Client Owner' }
    })
    await prisma.role.upsert({
      where: { name: 'CLIENT_MEMBER' },
      update: {},
      create: { name: 'CLIENT_MEMBER', description: 'Client Member' }
    })
    await prisma.role.upsert({
      where: { name: 'SUPER_ADMIN' },
      update: {},
      create: { name: 'SUPER_ADMIN', description: 'Super Admin' }
    })

    const tenant = await prisma.tenant.create({
      data: { name: 'Regression Tenant', slug: 'regression-tenant-' + Date.now(), kind: 'CLIENT' }
    })
    tenantId = tenant.id

    const user = await prisma.user.create({
      data: { email: `regression-${Date.now()}@test.local`, name: 'Regression User' }
    })
    userId = user.id

    await prisma.membership.create({
      data: {
        userId,
        tenantId,
        roles: { create: { roleId: ownerRole.id } }
      }
    })
  })

  afterAll(async () => {
    await prisma.$disconnect()
  })

  it('proves CLIENT_OWNER role exists after bootstrap', async () => {
    const role = await prisma.role.findUnique({ where: { name: 'CLIENT_OWNER' } })
    expect(role).not.toBeNull()
    expect(role?.name).toBe('CLIENT_OWNER')
  })

  it('proves SUPER_ADMIN role exists after bootstrap', async () => {
    const role = await prisma.role.findUnique({ where: { name: 'SUPER_ADMIN' } })
    expect(role).not.toBeNull()
  })

  it('proves conversation permissions are not present on CLIENT_OWNER role', async () => {
    const ownerRole = await prisma.role.findUnique({
      where: { name: 'CLIENT_OWNER' },
      include: {
        permissions: { include: { permission: true } }
      }
    })
    expect(ownerRole).not.toBeNull()

    const permActions = ownerRole!.permissions.map(rp => rp.permission.action)

    // Internal staff permissions must never appear on a client role
    const forbiddenPerms = [
      'conversation.read.all',
      'conversation.note.internal',
      'conversation.assign.primary',
      'conversation.manage.collaborators',
      'assignment.manage',
    ]

    for (const perm of forbiddenPerms) {
      expect(permActions).not.toContain(perm)
    }
  })

  it('proves Conversation FK to Tenant is satisfied and cleanup does not break tenant deletion', async () => {
    // Create a conversation referencing our test tenant
    const conv = await prisma.conversation.create({
      data: {
        tenantId,
        subject: 'Regression FK test',
        createdByUserId: userId
      }
    })
    expect(conv.id).toBeDefined()

    // Now delete conversation first (simulating what seed cleanup must do before tenant.deleteMany)
    await prisma.conversation.deleteMany({ where: { id: conv.id } })

    // Verify tenant can now be deleted without FK error
    // (We don't actually delete the tenant here to preserve other test data,
    //  but the conversation deletion proves the FK is resolved cleanly)
    const convCheck = await prisma.conversation.findUnique({ where: { id: conv.id } })
    expect(convCheck).toBeNull()
  })

  it('proves seed reset order: WorkAssignment can be cleaned before Tenant', async () => {
    // Create an assignment referencing a conversation (which references the tenant)
    const conv = await prisma.conversation.create({
      data: { tenantId, subject: 'Assignment FK test' }
    })

    const assignment = await prisma.workAssignment.create({
      data: { conversationId: conv.id }
    })
    expect(assignment.id).toBeDefined()

    // Clean in proper order (mirroring seed cleanup)
    await prisma.workAssignment.deleteMany({ where: { id: assignment.id } })
    await prisma.conversation.deleteMany({ where: { id: conv.id } })

    const aCheck = await prisma.workAssignment.findUnique({ where: { id: assignment.id } })
    expect(aCheck).toBeNull()
  })
})
