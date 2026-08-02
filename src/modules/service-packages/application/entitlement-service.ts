import { prisma } from '@/lib/db/prisma'

export interface ResolvedEntitlement {
  featureKey: string
  hasAccess: boolean
  valueType: string
  value: string
  isUsageMeasured: boolean
  isOverridden: boolean
  enforcement: string
}

export class EntitlementService {
  async getClientEntitlements(tenantId: string): Promise<ResolvedEntitlement[]> {
    const assignment = await prisma.clientPackageAssignment.findFirst({
      where: { tenantId, status: 'ACTIVE' },
      include: {
        packageVersion: {
          include: { entitlements: true }
        }
      }
    })

    if (!assignment) return []

    const baseEntitlements = assignment.packageVersion.entitlements
    
    // Fetch active overrides
    const overrides = await prisma.clientEntitlementOverride.findMany({
      where: {
        tenantId,
        effectiveStart: { lte: new Date() },
        OR: [
          { expiration: null },
          { expiration: { gt: new Date() } }
        ]
      }
    })

    const overrideMap = new Map<string, string>()
    for (const ov of overrides) {
      overrideMap.set(ov.featureKey, ov.overrideValue)
    }

    return baseEntitlements.map(ent => {
      const isOverridden = overrideMap.has(ent.featureKey)
      const value = isOverridden ? overrideMap.get(ent.featureKey)! : ent.value
      
      let hasAccess = true
      if (ent.valueType === 'BOOLEAN' && value === 'false') {
        hasAccess = false
      }

      return {
        featureKey: ent.featureKey,
        hasAccess,
        valueType: ent.valueType,
        value,
        isUsageMeasured: ent.isUsageMeasured,
        isOverridden,
        enforcement: ent.enforcement
      }
    })
  }

  async checkAccess(tenantId: string, featureKey: string): Promise<ResolvedEntitlement | null> {
    const entitlements = await getClientEntitlements(tenantId)
    return entitlements.find(e => e.featureKey === featureKey) || null
  }
}

// Singleton helper for functions
export async function getClientEntitlements(tenantId: string) {
  const service = new EntitlementService()
  return await service.getClientEntitlements(tenantId)
}
