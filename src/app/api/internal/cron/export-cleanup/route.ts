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

    // Bounded batch of expired export jobs
    const expiredJobs = await prisma.exportJob.findMany({
      where: {
        expiresAt: { lte: now },
        status: { in: ['COMPLETED', 'QUEUED', 'PROCESSING'] }
      },
      take: 50,
      include: { artifacts: true }
    })

    let cleanedCount = 0

    for (const job of expiredJobs) {
      await prisma.$transaction(async (tx) => {
        // Mark job EXPIRED
        await tx.exportJob.update({
          where: { id: job.id },
          data: { status: 'EXPIRED' }
        })

        // Soft-delete artifacts
        await tx.exportArtifact.updateMany({
          where: { exportJobId: job.id, deletedAt: null },
          data: { deletedAt: now }
        })

        // Log audit event for cleanup
        await tx.auditEvent.create({
          data: {
            eventType: 'EXPORT_ARTIFACT_CLEANUP',
            actorUserId: 'SYSTEM_CRON',
            resourceType: 'ExportJob',
            resourceId: job.id,
            metadata: {
              expiredAt: now.toISOString(),
              artifactIds: job.artifacts.map(a => a.id)
            },
            success: true
          }
        })
      })
      cleanedCount++
    }

    return NextResponse.json({ success: true, cleaned: cleanedCount })
  } catch (error: unknown) {
    return NextResponse.json(
      { error: (error as Error).message || 'Internal cleanup error' },
      { status: 500 }
    )
  }
}
