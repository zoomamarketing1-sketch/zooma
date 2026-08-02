import { PrismaClient } from '@prisma/client'
import { AssignmentService } from './assignment-service'

const prisma = new PrismaClient()
const service = new AssignmentService(prisma)

describe('AssignmentService Integration', () => {
  let tenantId: string;
  let employee1Id: string;
  let employee2Id: string;
  let conversationId: string;

  beforeAll(async () => {
    // Setup basic records
    const tenant = await prisma.tenant.create({
      data: { name: 'Test Tenant', slug: 'test-tenant-' + Date.now(), kind: 'INTERNAL' }
    })
    tenantId = tenant.id

    const emp1 = await prisma.user.create({
      data: { email: 'emp1-' + Date.now() + '@example.com', name: 'Emp 1' }
    })
    employee1Id = emp1.id

    const emp2 = await prisma.user.create({
      data: { email: 'emp2-' + Date.now() + '@example.com', name: 'Emp 2' }
    })
    employee2Id = emp2.id

    const conv = await prisma.conversation.create({
      data: { tenantId, subject: 'Test Conversation' }
    })
    conversationId = conv.id
  })

  afterAll(async () => {
    await prisma.$disconnect()
  })

  it('proves zero target references are rejected by database CHECK constraint', async () => {
    await expect(service.createAssignment({})).rejects.toThrow(/WorkAssignment_one_target_check/)
  })

  it('proves two target references are rejected by database CHECK constraint', async () => {
    const proj = await prisma.project.create({ data: { tenantId, name: 'Proj' } })
    await expect(service.createAssignment({
      conversationId,
      projectId: proj.id
    })).rejects.toThrow(/WorkAssignment_one_target_check/)
  })

  it('proves exactly one target reference succeeds', async () => {
    const assignment = await service.createAssignment({ conversationId })
    expect(assignment.id).toBeDefined()
    expect(assignment.conversationId).toBe(conversationId)
  })

  it('enforces only one active primary employee and handles concurrent assignments safely', async () => {
    const assignment = await service.createAssignment({ conversationId })

    // Assign emp1 as primary
    const res1 = await service.assignPrimary({
      assignmentId: assignment.id,
      employeeId: employee1Id,
      assignedBy: employee1Id,
      expectedVersion: 1
    })
    expect(res1.type).toBe('SUCCESS')
    if (res1.type === 'SUCCESS') {
      expect(res1.data.member.employeeId).toBe(employee1Id)
      expect(res1.data.assignment.version).toBe(2)
    }

    // Attempt concurrent assignment where expected version is stale
    const res2 = await service.assignPrimary({
      assignmentId: assignment.id,
      employeeId: employee2Id,
      assignedBy: employee2Id,
      expectedVersion: 1
    })
    expect(res2.type).toBe('CONFLICT')
    if (res2.type === 'CONFLICT') {
      expect(res2.message).toMatch(/modified by another request/)
    }

    // Assign emp2 with correct version
    const res3 = await service.assignPrimary({
      assignmentId: assignment.id,
      employeeId: employee2Id,
      assignedBy: employee2Id,
      expectedVersion: 2
    })
    expect(res3.type).toBe('SUCCESS')

    // Verify database state: 1 active primary, 1 historical primary
    const members = await prisma.workAssignmentMember.findMany({
      where: { assignmentId: assignment.id }
    })
    expect(members).toHaveLength(2)

    const active = members.filter(m => m.endedAt === null && m.memberType === 'PRIMARY')
    expect(active).toHaveLength(1)
    expect(active[0].employeeId).toBe(employee2Id)

    const historical = members.filter(m => m.endedAt !== null && m.memberType === 'PRIMARY')
    expect(historical).toHaveLength(1)
    expect(historical[0].employeeId).toBe(employee1Id)
  })

  it('prevents an employee from being both primary and collaborator concurrently', async () => {
    const assignment = await service.createAssignment({ conversationId })
    const assignRes = await service.assignPrimary({
      assignmentId: assignment.id,
      employeeId: employee1Id,
      assignedBy: employee1Id,
      expectedVersion: 1
    })
    expect(assignRes.type).toBe('SUCCESS')

    // Trying to add the same employee as a collaborator should fail unique index constraint
    const collabRes = await service.addCollaborator({
      assignmentId: assignment.id,
      employeeId: employee1Id,
      assignedBy: employee2Id,
    })
    expect(collabRes.type).toBe('CONFLICT')
    if (collabRes.type === 'CONFLICT') {
      expect(collabRes.message).toMatch(/already assigned/)
    }
  })
})
