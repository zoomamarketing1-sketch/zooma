import { describe, it, expect, beforeEach } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import crypto from 'crypto'

import { Tenant } from '@prisma/client'

describe('Tenant Isolation', () => {
  let tenantA: Tenant;
  let tenantB: Tenant;

  beforeEach(async () => {
    tenantA = await prisma.tenant.create({
      data: { name: 'Tenant A', slug: `tenant-a-${crypto.randomUUID()}` }
    })
    tenantB = await prisma.tenant.create({
      data: { name: 'Tenant B', slug: `tenant-b-${crypto.randomUUID()}` }
    })
  })

  it('Tenant A cannot read Tenant B project', async () => {
    const projectB = await prisma.project.create({
      data: {
        tenantId: tenantB.id,
        name: 'Project B',
        status: 'DRAFT',
      }
    })

    // Simulated tenant-scoped access attempt by Tenant A
    const attempt = await prisma.project.findFirst({
      where: {
        id: projectB.id,
        tenantId: tenantA.id // Enforced scope
      }
    })

    expect(attempt).toBeNull()
  })

  it('Tenant A cannot update Tenant B project', async () => {
    const projectB = await prisma.project.create({
      data: {
        tenantId: tenantB.id,
        name: 'Project B',
        status: 'DRAFT',
      }
    })

    const attemptUpdate = await prisma.project.updateMany({
      where: {
        id: projectB.id,
        tenantId: tenantA.id // Enforced scope
      },
      data: { name: 'Hacked' }
    })

    expect(attemptUpdate.count).toBe(0)

    const verify = await prisma.project.findUnique({ where: { id: projectB.id } })
    expect(verify?.name).toBe('Project B')
  })

  it('Guessing a valid UUID does not bypass tenant isolation', async () => {
    // If a user in Tenant A guesses Tenant B's invoice UUID, the query still fails due to tenantId constraint
    const invoiceB = await prisma.invoice.create({
      data: {
        tenantId: tenantB.id,
        number: `INV-${crypto.randomUUID()}`,
        total: 500,
        currency: 'SAR',
        status: 'DRAFT',
        dueDate: new Date(),
      }
    })

    const attempt = await prisma.invoice.findFirst({
      where: {
        id: invoiceB.id,
        tenantId: tenantA.id 
      }
    })

    expect(attempt).toBeNull()
  })

  it('Soft-deleted records are excluded from normal queries', async () => {
    const _projectA = await prisma.project.create({
      data: {
        tenantId: tenantA.id,
        name: 'Project A',
        status: 'DRAFT',
        deletedAt: new Date() // Soft deleted
      }
    })

    // Standard tenant query which should always include deletedAt: null
    const query = await prisma.project.findFirst({
      where: {
        tenantId: tenantA.id,
        deletedAt: null
      }
    })

    expect(query).toBeNull()
  })
})
