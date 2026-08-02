import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization')
    const secret = process.env.CRON_SECRET

    if (!secret || authHeader !== `Bearer ${secret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const now = new Date()

    // Atomic claim of pending scheduled package assignments whose effectiveStart has arrived
    const pendingAssignments = await prisma.clientPackageAssignment.findMany({
      where: {
        status: 'PENDING',
        effectiveStart: { lte: now },
        packageVersion: {
          package: {
            status: { not: 'ARCHIVED' }
          }
        }
      },
      take: 50,
      include: { packageVersion: true }
    })

    let activatedCount = 0

    for (const assignment of pendingAssignments) {
      await prisma.$transaction(async (tx) => {
        // Deactivate existing ACTIVE assignment for the tenant
        await tx.clientPackageAssignment.updateMany({
          where: { tenantId: assignment.tenantId, status: 'ACTIVE' },
          data: { status: 'EXPIRED', effectiveEnd: now }
        })

        // Activate scheduled assignment
        await tx.clientPackageAssignment.update({
          where: { id: assignment.id },
          data: { status: 'ACTIVE' }
        })

        // Log package change event for historical preservation
        await tx.packageChangeEvent.create({
          data: {
            tenantId: assignment.tenantId,
            assignmentId: assignment.id,
            eventType: 'SCHEDULED_ACTIVATION',
            newVersionId: assignment.packageVersionId,
            reason: 'Automated cron activation',
            changedBy: 'SYSTEM_CRON'
          }
        })
      })
      activatedCount++
    }

    return NextResponse.json({ success: true, processed: activatedCount })
  } catch (error: unknown) {
    return NextResponse.json(
      { error: (error as Error).message || 'Internal cron error' },
      { status: 500 }
    )
  }
}
