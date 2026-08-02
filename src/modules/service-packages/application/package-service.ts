import { prisma } from '@/lib/db/prisma'

export interface CreatePackageInput {
  key: string
  nameEn: string
  nameAr: string
  description?: string
  visibility?: 'PUBLIC' | 'INTERNAL'
  clientSelectable?: boolean
}

export interface PublishVersionInput {
  packageId: string
  versionId: string
  publishedBy: string
}

export interface AssignPackageInput {
  tenantId: string
  packageVersionId: string
  assignedBy: string
  reason?: string
}

export class PackageService {
  async createPackage(input: CreatePackageInput) {
    return await prisma.servicePackage.create({
      data: {
        key: input.key,
        nameEn: input.nameEn,
        nameAr: input.nameAr,
        description: input.description,
        visibility: input.visibility || 'PUBLIC',
        clientSelectable: input.clientSelectable || false,
        status: 'DRAFT',
      }
    })
  }

  async createDraftVersion(packageId: string, details: {
    currency?: string
    priceSnapshot?: number
    billingInterval?: string
    publicDescription?: string
    internalNotes?: string
  }, entitlements: Array<{ key: string, value: string, type: string, isUsage: boolean, label?: string }>) {
    
    return await prisma.$transaction(async (tx) => {
      const pkg = await tx.servicePackage.findUnique({ where: { id: packageId } })
      if (!pkg) throw new Error('Package not found')

      const existingVersions = await tx.servicePackageVersion.count({ where: { packageId } })
      const versionNumber = existingVersions + 1

      const version = await tx.servicePackageVersion.create({
        data: {
          packageId,
          versionNumber,
          effectiveDate: new Date(),
          currency: details.currency,
          priceSnapshot: details.priceSnapshot,
          billingInterval: details.billingInterval,
          publicDescription: details.publicDescription,
          internalNotes: details.internalNotes,
          status: 'DRAFT'
        }
      })

      if (entitlements.length > 0) {
        await tx.servicePackageEntitlement.createMany({
          data: entitlements.map(e => ({
            packageVersionId: version.id,
            featureKey: e.key,
            valueType: e.type,
            value: e.value,
            isUsageMeasured: e.isUsage,
            clientLabel: e.label
          }))
        })
      }

      return version
    })
  }

  async publishVersion(input: PublishVersionInput) {
    return await prisma.$transaction(async (tx) => {
      const version = await tx.servicePackageVersion.findUnique({
        where: { id: input.versionId },
        include: { package: true }
      })
      if (!version) throw new Error('Version not found')
      if (version.packageId !== input.packageId) throw new Error('Version mismatch')
      if (version.status === 'PUBLISHED') throw new Error('Version is already published')
      if (version.package.status === 'ARCHIVED') throw new Error('Cannot publish version for archived package')

      const updated = await tx.servicePackageVersion.update({
        where: { id: input.versionId },
        data: {
          status: 'PUBLISHED',
          publishedBy: input.publishedBy,
          publishedAt: new Date(),
          effectiveDate: new Date()
        }
      })

      // If this is the first published version, mark package as active
      if (version.package.status === 'DRAFT') {
        await tx.servicePackage.update({
          where: { id: input.packageId },
          data: { status: 'ACTIVE' }
        })
      }

      return updated
    })
  }

  async assignPackage(input: AssignPackageInput) {
    return await prisma.$transaction(async (tx) => {
      const version = await tx.servicePackageVersion.findUnique({
        where: { id: input.packageVersionId },
        include: { package: true }
      })
      
      if (!version) throw new Error('Package version not found')
      if (version.status !== 'PUBLISHED') throw new Error('Cannot assign an unpublished package version')
      if (version.package.status === 'ARCHIVED') throw new Error('Cannot assign an archived package')

      // Check current active assignment
      const current = await tx.clientPackageAssignment.findFirst({
        where: { tenantId: input.tenantId, status: 'ACTIVE' }
      })

      if (current) {
        if (current.packageVersionId === input.packageVersionId) {
          throw new Error('Client already has this package version active')
        }
        
        // Deactivate current
        await tx.clientPackageAssignment.update({
          where: { id: current.id },
          data: {
            status: 'EXPIRED',
            effectiveEnd: new Date(),
            changedBy: input.assignedBy,
            version: { increment: 1 }
          }
        })

        // Record change event
        await tx.packageChangeEvent.create({
          data: {
            tenantId: input.tenantId,
            assignmentId: current.id,
            eventType: 'UPGRADE_OR_CHANGE',
            oldVersionId: current.packageVersionId,
            newVersionId: input.packageVersionId,
            reason: input.reason,
            changedBy: input.assignedBy
          }
        })
      }

      // Create new assignment
      const newAssignment = await tx.clientPackageAssignment.create({
        data: {
          tenantId: input.tenantId,
          packageVersionId: input.packageVersionId,
          status: 'ACTIVE',
          effectiveStart: new Date(),
          source: 'ADMIN',
          reason: input.reason,
          createdBy: input.assignedBy
        }
      })

      if (!current) {
        await tx.packageChangeEvent.create({
          data: {
            tenantId: input.tenantId,
            assignmentId: newAssignment.id,
            eventType: 'INITIAL_ASSIGNMENT',
            newVersionId: input.packageVersionId,
            reason: input.reason,
            changedBy: input.assignedBy
          }
        })
      }

      return newAssignment
    })
  }
}
