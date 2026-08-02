import { prisma } from '@/lib/db/prisma'
import { ExportRegistryService } from './export-registry'
import { CsvSanitizer } from './csv-sanitizer'
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'

export class ExportWorker {
  private registry = new ExportRegistryService()

  async processPendingJobs(batchSize = 5) {
    const jobs = await prisma.exportJob.findMany({
      where: { status: 'QUEUED' },
      orderBy: { requestedAt: 'asc' },
      take: batchSize
    })

    if (jobs.length === 0) return

    for (const job of jobs) {
      // Claim job atomically
      const leaseUntil = new Date(Date.now() + 5 * 60 * 1000) // 5 minutes
      const claimed = await prisma.exportJob.updateMany({
        where: { id: job.id, status: 'QUEUED' },
        data: { status: 'PROCESSING', startedAt: new Date(), processingLeaseUntil: leaseUntil }
      })

      if (claimed.count === 0) continue

      try {
        const definition = this.registry.getDefinition(job.exportType)
        if (!definition) throw new Error(`Unknown export type ${job.exportType}`)

        // Fetch data (stubbed for demonstration)
        let data: Record<string, unknown>[] = []
        if (job.exportType === 'LEADS_CSV' || job.exportType === 'LEADS_JSON') {
          data = await prisma.lead.findMany({ where: { tenantId: job.tenantId }, take: 1000 })
        } else if (job.exportType === 'INTELLIGENCE_CSV') {
          data = await prisma.clientIntelligenceSnapshot.findMany({ where: { tenantId: job.tenantId }, take: 1000 })
        }

        let fileContent = ''
        const ext = definition.format.toLowerCase()

        if (definition.format === 'CSV') {
          if (data.length > 0) {
            const headers = Object.keys(data[0])
            fileContent = CsvSanitizer.generateCsv(headers, data)
          }
        } else if (definition.format === 'JSON') {
          fileContent = JSON.stringify(data, null, 2)
        }

        // Save to secure local storage
        const fileName = `export_${job.id}_${Date.now()}.${ext}`
        const storageDir = path.join(process.cwd(), '.storage', 'exports', job.tenantId)
        fs.mkdirSync(storageDir, { recursive: true })
        fs.chmodSync(storageDir, 0o700)
        
        const filePath = path.join(storageDir, fileName)
        fs.writeFileSync(filePath, fileContent, { mode: 0o600 })

        const fileSizeBytes = fs.statSync(filePath).size
        const fileHash = crypto.createHash('sha256').update(fileContent).digest('hex')

        await prisma.$transaction(async (tx) => {
          // Create file asset first
          const asset = await tx.fileAsset.create({
            data: {
              tenantId: job.tenantId,
              storageKey: `local://${filePath}`,
              filename: fileName,
              mimeType: ext === 'csv' ? 'text/csv' : 'application/json',
              sizeBytes: fileSizeBytes,
              status: 'READY'
            }
          })

          const artifact = await tx.exportArtifact.create({
            data: {
              exportJobId: job.id,
              fileAssetId: asset.id,
              contentDigest: fileHash,
              mimeType: ext === 'csv' ? 'text/csv' : 'application/json',
              sizeBytes: fileSizeBytes,
              expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
            }
          })

          await tx.exportJob.update({
            where: { id: job.id },
            data: {
              status: 'COMPLETED',
              completedAt: new Date(),
              rowCount: data.length,
              processingLeaseUntil: null
            }
          })
        })

      } catch (error: unknown) {
        await prisma.exportJob.update({
          where: { id: job.id },
          data: {
            status: 'FAILED',
            failedAt: new Date(),
            failureCategory: (error as Error).message || 'Unknown error during export generation',
            processingLeaseUntil: null
          }
        })
      }
    }
  }
}
