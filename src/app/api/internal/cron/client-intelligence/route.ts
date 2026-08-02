import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { IntelligenceService } from '@/modules/client-intelligence/application/intelligence-service'

export async function GET(request: Request) {
  try {
    const service = new IntelligenceService()
    
    // Process top 100 active tenants that need a refresh
    const tenantsToRefresh = await prisma.tenant.findMany({
      where: {
        AND: [
          // If kind === CLIENT is the right filter, use that instead of status which doesn't exist
          { kind: 'CLIENT' },
          {
            OR: [
              {
                clientIntelligenceSnapshots: {
                  none: {}
                }
              },
              {
                clientIntelligenceSnapshots: {
                  some: {
                    refreshAfter: { lte: new Date() }
                  }
                }
              }
            ]
          }
        ]
      },
      take: 100,
      select: { id: true }
    })

    const results = []
    for (const tenant of tenantsToRefresh) {
      try {
        await service.generateSnapshot(tenant.id)
        results.push({ tenantId: tenant.id, status: 'success' })
      } catch (err: unknown) {
        results.push({ tenantId: tenant.id, status: 'error', error: (err as Error).message })
      }
    }
    
    return NextResponse.json({ success: true, processedCount: results.length, results })
  } catch (error: unknown) {
    console.error('CRON_INTELLIGENCE_ERROR', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
