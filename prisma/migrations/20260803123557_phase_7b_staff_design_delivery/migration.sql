-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "FileVisibility" ADD VALUE 'STAFF_INTERNAL';
ALTER TYPE "FileVisibility" ADD VALUE 'CLIENT_DELIVERABLE';

-- CreateTable
CREATE TABLE "ProjectBrief" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "objective" TEXT,
    "targetAudience" TEXT,
    "brandDirection" TEXT,
    "requiredDeliverables" JSONB,
    "dimensions" TEXT,
    "platforms" TEXT,
    "references" TEXT,
    "copyRequirements" TEXT,
    "deadline" TIMESTAMP(3),
    "priority" TEXT NOT NULL DEFAULT 'NORMAL',
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "clientApproved" BOOLEAN NOT NULL DEFAULT false,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProjectBrief_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DesignDeliverable" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "taskId" TEXT,
    "tenantId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "deliverableType" TEXT NOT NULL DEFAULT 'IMAGE',
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "primaryDesignerId" TEXT,
    "currentVersionId" TEXT,
    "clientVisible" BOOLEAN NOT NULL DEFAULT false,
    "dueDate" TIMESTAMP(3),
    "submittedInternallyAt" TIMESTAMP(3),
    "publishedToClientAt" TIMESTAMP(3),
    "approvedAt" TIMESTAMP(3),
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DesignDeliverable_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DesignDeliverableVersion" (
    "id" TEXT NOT NULL,
    "deliverableId" TEXT NOT NULL,
    "versionNumber" INTEGER NOT NULL,
    "fileAssetId" TEXT NOT NULL,
    "previewFileAssetId" TEXT,
    "changeSummary" TEXT,
    "createdBy" TEXT,
    "internalReviewStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "clientVisibility" BOOLEAN NOT NULL DEFAULT false,
    "fileChecksum" TEXT,
    "fileSize" INTEGER,
    "mimeType" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DesignDeliverableVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RevisionRequest" (
    "id" TEXT NOT NULL,
    "deliverableId" TEXT NOT NULL,
    "deliverableVersionId" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "requestedBy" TEXT,
    "assignedTo" TEXT,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "summary" TEXT NOT NULL,
    "structuredItems" JSONB,
    "priority" TEXT NOT NULL DEFAULT 'NORMAL',
    "dueDate" TIMESTAMP(3),
    "revisionRound" INTEGER NOT NULL DEFAULT 1,
    "includedInPackage" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RevisionRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeliverableFeedback" (
    "id" TEXT NOT NULL,
    "deliverableId" TEXT NOT NULL,
    "deliverableVersionId" TEXT NOT NULL,
    "clientUserId" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "feedbackText" TEXT NOT NULL,
    "feedbackType" TEXT NOT NULL DEFAULT 'GENERAL',
    "visibility" TEXT NOT NULL DEFAULT 'CLIENT_VISIBLE',
    "resolvedAt" TIMESTAMP(3),
    "resolvedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DeliverableFeedback_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProjectBrief_tenantId_idx" ON "ProjectBrief"("tenantId");

-- CreateIndex
CREATE INDEX "ProjectBrief_projectId_idx" ON "ProjectBrief"("projectId");

-- CreateIndex
CREATE INDEX "DesignDeliverable_tenantId_idx" ON "DesignDeliverable"("tenantId");

-- CreateIndex
CREATE INDEX "DesignDeliverable_projectId_idx" ON "DesignDeliverable"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "DesignDeliverableVersion_deliverableId_versionNumber_key" ON "DesignDeliverableVersion"("deliverableId", "versionNumber");

-- CreateIndex
CREATE INDEX "RevisionRequest_tenantId_idx" ON "RevisionRequest"("tenantId");

-- CreateIndex
CREATE INDEX "DeliverableFeedback_tenantId_idx" ON "DeliverableFeedback"("tenantId");

-- AddForeignKey
ALTER TABLE "ProjectBrief" ADD CONSTRAINT "ProjectBrief_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectBrief" ADD CONSTRAINT "ProjectBrief_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DesignDeliverable" ADD CONSTRAINT "DesignDeliverable_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DesignDeliverable" ADD CONSTRAINT "DesignDeliverable_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "Task"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DesignDeliverable" ADD CONSTRAINT "DesignDeliverable_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DesignDeliverableVersion" ADD CONSTRAINT "DesignDeliverableVersion_deliverableId_fkey" FOREIGN KEY ("deliverableId") REFERENCES "DesignDeliverable"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DesignDeliverableVersion" ADD CONSTRAINT "DesignDeliverableVersion_fileAssetId_fkey" FOREIGN KEY ("fileAssetId") REFERENCES "FileAsset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DesignDeliverableVersion" ADD CONSTRAINT "DesignDeliverableVersion_previewFileAssetId_fkey" FOREIGN KEY ("previewFileAssetId") REFERENCES "FileAsset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RevisionRequest" ADD CONSTRAINT "RevisionRequest_deliverableId_fkey" FOREIGN KEY ("deliverableId") REFERENCES "DesignDeliverable"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RevisionRequest" ADD CONSTRAINT "RevisionRequest_deliverableVersionId_fkey" FOREIGN KEY ("deliverableVersionId") REFERENCES "DesignDeliverableVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RevisionRequest" ADD CONSTRAINT "RevisionRequest_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeliverableFeedback" ADD CONSTRAINT "DeliverableFeedback_deliverableId_fkey" FOREIGN KEY ("deliverableId") REFERENCES "DesignDeliverable"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeliverableFeedback" ADD CONSTRAINT "DeliverableFeedback_deliverableVersionId_fkey" FOREIGN KEY ("deliverableVersionId") REFERENCES "DesignDeliverableVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeliverableFeedback" ADD CONSTRAINT "DeliverableFeedback_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
