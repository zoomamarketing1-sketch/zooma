import { prisma } from '@/lib/db/prisma'
import { ExportRegistryService } from './export-registry'
import crypto from 'crypto'

export interface RequestExportInput {
  tenantId: string
  requestedBy: string
  exportType: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  filters?: Record<string, any>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  authorizedScope?: Record<string, any>
}

export class ExportService {
  private registry = new ExportRegistryService()

  async requestExport(input: RequestExportInput) {
    const definition = this.registry.getDefinition(input.exportType)
    if (!definition) throw new Error('Unsupported export type')

    const idempotencyKey = crypto.createHash('sha256').update(`${input.tenantId}-${input.exportType}-${Date.now()}`).digest('hex')

    return await prisma.exportJob.create({
      data: {
        tenantId: input.tenantId,
        requestedBy: input.requestedBy,
        exportType: input.exportType,
        format: definition.format,
        status: 'QUEUED',
        authorizedScope: input.authorizedScope || {},
        validatedFilters: input.filters || {},
        schemaVersion: '1.0',
        redactionPolicyVersion: '1.0',
        idempotencyKey,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
      }
    })
  }

  async getJobStatus(jobId: string, tenantId: string) {
    const job = await prisma.exportJob.findFirst({
      where: { id: jobId, tenantId },
      include: { artifacts: true }
    })
    if (!job) throw new Error('Export job not found')
    return job
  }

  async recordDownload(jobId: string, artifactId: string, downloadingUserId: string, tenantId: string, ipAddress: string) {
    return await prisma.exportDownloadEvent.create({
      data: {
        exportJobId: jobId,
        artifactId,
        downloadingUserId,
        tenantId,
        safeRequestContext: { ipAddress }
      }
    })
  }
}
