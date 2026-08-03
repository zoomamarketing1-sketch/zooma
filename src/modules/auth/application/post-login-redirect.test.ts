import { resolvePostLoginDestination } from './post-login-redirect'
import { prisma } from '@/lib/db/prisma'
import { vi, describe, it, expect, beforeEach } from 'vitest'

vi.mock('@/lib/db/prisma', () => ({
  prisma: {
    membership: {
      findFirst: vi.fn(),
      findMany: vi.fn()
    }
  }
}))

describe('resolvePostLoginDestination', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns /forbidden if no memberships exist', async () => {
    ;(prisma.membership.findMany as any).mockResolvedValue([])
    
    const result = await resolvePostLoginDestination('user-1')
    expect(result).toBe('/forbidden')
  })

  it('returns /admin for internal membership with admin.dashboard.read', async () => {
    ;(prisma.membership.findMany as any).mockResolvedValue([
      {
        tenant: { kind: 'INTERNAL' },
        roles: [
          {
            role: {
              permissions: [{ permission: { action: 'admin.dashboard.read' } }]
            }
          }
        ]
      }
    ])

    const result = await resolvePostLoginDestination('user-1')
    expect(result).toBe('/admin')
  })

  it('returns /staff/design for internal membership with design.workspace.read', async () => {
    ;(prisma.membership.findMany as any).mockResolvedValue([
      {
        tenant: { kind: 'INTERNAL' },
        roles: [
          {
            role: {
              permissions: [{ permission: { action: 'design.workspace.read' } }]
            }
          }
        ]
      }
    ])

    const result = await resolvePostLoginDestination('user-1')
    expect(result).toBe('/staff/design')
  })

  it('returns /sales for internal membership with sales.leads.read', async () => {
    ;(prisma.membership.findMany as any).mockResolvedValue([
      {
        tenant: { kind: 'INTERNAL' },
        roles: [
          {
            role: {
              permissions: [{ permission: { action: 'sales.leads.read' } }]
            }
          }
        ]
      }
    ])

    const result = await resolvePostLoginDestination('user-1')
    expect(result).toBe('/sales')
  })

  it('returns /staff for internal membership with no specific high-priority perms', async () => {
    ;(prisma.membership.findMany as any).mockResolvedValue([
      {
        tenant: { kind: 'INTERNAL' },
        roles: [
          {
            role: {
              permissions: [{ permission: { action: 'staff.workspace.read' } }]
            }
          }
        ]
      }
    ])

    const result = await resolvePostLoginDestination('user-1')
    expect(result).toBe('/staff')
  })

  it('returns /portal for client owner or member', async () => {
    ;(prisma.membership.findMany as any).mockResolvedValue([
      {
        tenant: { kind: 'CLIENT' },
        roles: [
          {
            role: {
              name: 'CLIENT_OWNER',
              permissions: []
            }
          }
        ]
      }
    ])

    const result = await resolvePostLoginDestination('user-1')
    expect(result).toBe('/portal')
  })

  it('prioritizes internal over client if user has both (e.g. ZOOMA staff acting as client member)', async () => {
    ;(prisma.membership.findMany as any).mockResolvedValue([
      {
        tenant: { kind: 'CLIENT' },
        roles: [
          {
            role: { name: 'CLIENT_OWNER', permissions: [] }
          }
        ]
      },
      {
        tenant: { kind: 'INTERNAL' },
        roles: [
          {
            role: {
              name: 'SUPER_ADMIN',
              permissions: [{ permission: { action: 'admin.dashboard.read' } }]
            }
          }
        ]
      }
    ])

    const result = await resolvePostLoginDestination('user-1')
    expect(result).toBe('/admin')
  })
})
