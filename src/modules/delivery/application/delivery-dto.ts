import { DesignDeliverable, DesignDeliverableVersion, ProjectBrief, DeliverableFeedback } from '@prisma/client'

export type ClientDeliverableDTO = {
  id: string
  title: string
  deliverableType: string
  status: string
  dueDate: Date | null
  submittedInternallyAt: Date | null
  publishedToClientAt: Date | null
  approvedAt: Date | null
  currentVersionNumber: number
  clientVisible: boolean
  createdAt: Date
  updatedAt: Date
  versions: ClientDeliverableVersionDTO[]
  feedback: ClientFeedbackDTO[]
}

export type ClientDeliverableVersionDTO = {
  id: string
  versionNumber: number
  previewFileAssetId: string | null
  fileAssetId: string | null
  fileSize: number | null
  mimeType: string | null
  createdAt: Date
}

export type ClientFeedbackDTO = {
  id: string
  feedbackText: string
  feedbackType: string
  createdAt: Date
}

export function toClientDeliverableDTO(
  deliverable: DesignDeliverable & { versions: DesignDeliverableVersion[], feedback: DeliverableFeedback[] }
): ClientDeliverableDTO {
  return {
    id: deliverable.id,
    title: deliverable.title,
    deliverableType: deliverable.deliverableType,
    status: deliverable.status,
    dueDate: deliverable.dueDate,
    submittedInternallyAt: deliverable.submittedInternallyAt,
    publishedToClientAt: deliverable.publishedToClientAt,
    approvedAt: deliverable.approvedAt,
    currentVersionNumber: deliverable.versions.length > 0 ? deliverable.versions[0].versionNumber : 0,
    clientVisible: deliverable.clientVisible,
    createdAt: deliverable.createdAt,
    updatedAt: deliverable.updatedAt,
    versions: deliverable.versions
      .filter((v) => v.clientVisibility)
      .map((v) => ({
        id: v.id,
        versionNumber: v.versionNumber,
        previewFileAssetId: v.previewFileAssetId,
        fileAssetId: v.fileAssetId,
        fileSize: v.fileSize,
        mimeType: v.mimeType,
        createdAt: v.createdAt,
      })),
    feedback: deliverable.feedback
      .filter(f => f.visibility === 'CLIENT_VISIBLE')
      .map((f) => ({
        id: f.id,
        feedbackText: f.feedbackText,
        feedbackType: f.feedbackType,
        createdAt: f.createdAt,
      })),
  }
}

export type ClientProjectBriefDTO = {
  id: string
  title: string
  objective: string | null
  targetAudience: string | null
  brandDirection: string | null
  requiredDeliverables: any | null
  dimensions: string | null
  platforms: string | null
  references: string | null
  copyRequirements: string | null
  deadline: Date | null
  status: string
  version: number
  updatedAt: Date
}

export function toClientProjectBriefDTO(brief: ProjectBrief): ClientProjectBriefDTO {
  // Only return if it's clientApproved or safe to show
  return {
    id: brief.id,
    title: brief.title,
    objective: brief.objective,
    targetAudience: brief.targetAudience,
    brandDirection: brief.brandDirection,
    requiredDeliverables: brief.requiredDeliverables,
    dimensions: brief.dimensions,
    platforms: brief.platforms,
    references: brief.references,
    copyRequirements: brief.copyRequirements,
    deadline: brief.deadline,
    status: brief.status,
    version: brief.version,
    updatedAt: brief.updatedAt,
  }
}
