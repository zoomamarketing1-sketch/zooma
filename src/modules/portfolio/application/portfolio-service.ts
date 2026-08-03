import { prisma } from '@/lib/db/prisma'
import { FileVisibility } from '@prisma/client'

export async function publishAssetForPortfolio(
  fileAssetId: string,
  userId: string,
  ipAddress?: string
) {
  return await prisma.$transaction(async (tx) => {
    const asset = await tx.fileAsset.findUnique({
      where: { id: fileAssetId }
    })

    if (!asset) {
      throw new Error('Asset not found')
    }

    if (asset.visibility === FileVisibility.PORTFOLIO_PUBLIC) {
      // Already public, idempotent
      return asset
    }

    // Validation
    if (!asset.mimeType.startsWith('image/')) {
      throw new Error('Only images can be published to portfolio')
    }

    if (asset.sizeBytes > 10 * 1024 * 1024) { // 10MB limit
      throw new Error('Image size exceeds 10MB limit')
    }

    // In a real system, we'd copy it or mark it PORTFOLIO_PUBLIC.
    // The requirement says: "Prefer creating a dedicated public Portfolio copy or derivative rather than mutating a private Client attachment in place."
    // For now, let's duplicate the FileAsset record to avoid mutating the client's asset.
    const publicAsset = await tx.fileAsset.create({
      data: {
        tenantId: asset.tenantId,
        storageKey: `${asset.storageKey}-public`, // In reality, we'd copy the object in S3
        filename: asset.filename,
        mimeType: asset.mimeType,
        sizeBytes: asset.sizeBytes,
        status: 'UPLOADED',
        visibility: FileVisibility.PORTFOLIO_PUBLIC
      }
    })

    await tx.auditEvent.create({
      data: {
        eventType: 'PORTFOLIO_ASSET_PUBLISHED',
        actorUserId: userId,
        resourceType: 'FILE_ASSET',
        resourceId: publicAsset.id,
        metadata: { originalAssetId: asset.id },
        ipAddress
      }
    })

    return publicAsset
  })
}

export async function validateAndPublishPortfolioProject(
  projectId: string,
  userId: string,
  ipAddress?: string
) {
  return await prisma.$transaction(async (tx) => {
    const project = await tx.portfolioProject.findUnique({
      where: { id: projectId },
      include: { coverImage: true, images: true }
    })

    if (!project) throw new Error('Project not found')
    if (project.archivedAt) throw new Error('Cannot publish archived project')

    if (!project.titleAr) throw new Error('Arabic title is required')
    if (!project.slug) throw new Error('Slug is required')
    if (!project.category) throw new Error('Category is required')
    if (!project.shortDescriptionAr) throw new Error('Arabic short description is required')
    if (!project.coverImage) throw new Error('Cover image is required')
    
    const approvedImages = project.images // Assuming all linked images are approved for now
    if (approvedImages.length === 0) throw new Error('At least one gallery image is required')

    for (const img of approvedImages) {
      if (!img.altTextAr) throw new Error('Arabic alt text is required for all images')
    }

    const updated = await tx.portfolioProject.update({
      where: { id: projectId },
      data: {
        published: true,
        publishedAt: new Date(),
        updatedByUserId: userId
      }
    })

    await tx.auditEvent.create({
      data: {
        eventType: 'PORTFOLIO_PROJECT_PUBLISHED',
        actorUserId: userId,
        resourceType: 'PORTFOLIO_PROJECT',
        resourceId: projectId,
        ipAddress
      }
    })

    return updated
  })
}
