/*
  Warnings:

  - You are about to drop the column `taskId` on the `DesignDeliverable` table. All the data in the column will be lost.
  - You are about to drop the column `taskId` on the `WorkAssignment` table. All the data in the column will be lost.
  - You are about to drop the `Task` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "DesignDeliverable" DROP CONSTRAINT "DesignDeliverable_taskId_fkey";

-- DropForeignKey
ALTER TABLE "Task" DROP CONSTRAINT "Task_projectId_fkey";

-- DropForeignKey
ALTER TABLE "WorkAssignment" DROP CONSTRAINT "WorkAssignment_taskId_fkey";

-- AlterTable
ALTER TABLE "DesignDeliverable" DROP COLUMN "taskId";

-- AlterTable
ALTER TABLE "WorkAssignment" DROP COLUMN "taskId";

-- DropTable
DROP TABLE "Task";

-- CreateTable
CREATE TABLE "LegalDocument" (
    "id" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "contentUrl" TEXT,
    "contentHtml" TEXT,
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "LegalDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LegalAcceptance" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "legalDocumentId" TEXT NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "acceptedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LegalAcceptance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PublicSubmissionIdempotency" (
    "id" TEXT NOT NULL,
    "operation" TEXT NOT NULL,
    "keyHash" TEXT NOT NULL,
    "payloadHash" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'IN_PROGRESS',
    "resourceId" TEXT,
    "responseSnapshot" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PublicSubmissionIdempotency_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LegalDocument_documentType_active_idx" ON "LegalDocument"("documentType", "active");

-- CreateIndex
CREATE UNIQUE INDEX "LegalDocument_documentType_version_key" ON "LegalDocument"("documentType", "version");

-- CreateIndex
CREATE INDEX "LegalAcceptance_userId_legalDocumentId_idx" ON "LegalAcceptance"("userId", "legalDocumentId");

-- CreateIndex
CREATE INDEX "PublicSubmissionIdempotency_expiresAt_idx" ON "PublicSubmissionIdempotency"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "PublicSubmissionIdempotency_operation_keyHash_key" ON "PublicSubmissionIdempotency"("operation", "keyHash");

-- AddForeignKey
ALTER TABLE "LegalAcceptance" ADD CONSTRAINT "LegalAcceptance_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LegalAcceptance" ADD CONSTRAINT "LegalAcceptance_legalDocumentId_fkey" FOREIGN KEY ("legalDocumentId") REFERENCES "LegalDocument"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
