/*
  Warnings:

  - You are about to drop the `AuthenticationBlock` table. If the table is not empty, all the data it contains will be lost.

*/
-- AlterTable
ALTER TABLE "SecurityEvent" ADD COLUMN     "category" TEXT NOT NULL DEFAULT 'AUTHENTICATION',
ADD COLUMN     "confidence" TEXT NOT NULL DEFAULT 'LOW',
ADD COLUMN     "correlationId" TEXT,
ADD COLUMN     "count" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "dedupHash" TEXT,
ADD COLUMN     "emailHash" TEXT,
ADD COLUMN     "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "resolution" TEXT,
ADD COLUMN     "reviewStatus" TEXT NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "safeMetadata" JSONB,
ADD COLUMN     "safeReasonCode" TEXT;

-- DropTable
DROP TABLE "AuthenticationBlock";

-- CreateTable
CREATE TABLE "SecuritySignal" (
    "id" TEXT NOT NULL,
    "eventId" TEXT,
    "signalType" TEXT NOT NULL,
    "weight" INTEGER NOT NULL DEFAULT 1,
    "confidence" TEXT NOT NULL DEFAULT 'LOW',
    "scopeType" TEXT NOT NULL,
    "scopeDigest" TEXT NOT NULL,
    "ruleVersion" TEXT,
    "safeMetadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SecuritySignal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SecurityBlock" (
    "id" TEXT NOT NULL,
    "scopeType" TEXT NOT NULL,
    "scopeDigest" TEXT NOT NULL,
    "blockType" TEXT NOT NULL DEFAULT 'AUTHENTICATION',
    "reasonCode" TEXT NOT NULL,
    "severity" TEXT NOT NULL DEFAULT 'MEDIUM',
    "confidence" TEXT NOT NULL DEFAULT 'HIGH',
    "source" TEXT NOT NULL DEFAULT 'SYSTEM',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "blockedUntil" TIMESTAMP(3) NOT NULL,
    "permanent" BOOLEAN NOT NULL DEFAULT false,
    "createdBy" TEXT,
    "reviewedBy" TEXT,
    "revokedBy" TEXT,
    "revokedAt" TIMESTAMP(3),
    "appealStatus" TEXT NOT NULL DEFAULT 'NONE',
    "relatedEventId" TEXT,
    "ruleVersion" TEXT,
    "safeNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SecurityBlock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BlockAppeal" (
    "id" TEXT NOT NULL,
    "publicReference" TEXT NOT NULL,
    "blockId" TEXT NOT NULL,
    "userId" TEXT,
    "contactEmail" TEXT,
    "contactPhone" TEXT,
    "appealMessage" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'SUBMITTED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),
    "reviewerId" TEXT,
    "decision" TEXT,
    "internalNotes" TEXT,
    "resolutionReason" TEXT,

    CONSTRAINT "BlockAppeal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProviderSyncLog" (
    "id" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "externalRef" TEXT,
    "desiredState" TEXT NOT NULL,
    "actualState" TEXT NOT NULL,
    "attemptCount" INTEGER NOT NULL DEFAULT 0,
    "lastFailure" TEXT,
    "synchronizedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProviderSyncLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SecuritySignal_scopeType_scopeDigest_idx" ON "SecuritySignal"("scopeType", "scopeDigest");

-- CreateIndex
CREATE INDEX "SecuritySignal_expiresAt_idx" ON "SecuritySignal"("expiresAt");

-- CreateIndex
CREATE INDEX "SecurityBlock_scopeType_scopeDigest_idx" ON "SecurityBlock"("scopeType", "scopeDigest");

-- CreateIndex
CREATE INDEX "SecurityBlock_blockType_idx" ON "SecurityBlock"("blockType");

-- CreateIndex
CREATE INDEX "SecurityBlock_blockedUntil_idx" ON "SecurityBlock"("blockedUntil");

-- CreateIndex
CREATE UNIQUE INDEX "BlockAppeal_publicReference_key" ON "BlockAppeal"("publicReference");

-- CreateIndex
CREATE INDEX "BlockAppeal_blockId_idx" ON "BlockAppeal"("blockId");

-- CreateIndex
CREATE INDEX "BlockAppeal_status_idx" ON "BlockAppeal"("status");

-- CreateIndex
CREATE INDEX "ProviderSyncLog_provider_actualState_idx" ON "ProviderSyncLog"("provider", "actualState");

-- CreateIndex
CREATE INDEX "SecurityEvent_dedupHash_idx" ON "SecurityEvent"("dedupHash");

-- AddForeignKey
ALTER TABLE "BlockAppeal" ADD CONSTRAINT "BlockAppeal_blockId_fkey" FOREIGN KEY ("blockId") REFERENCES "SecurityBlock"("id") ON DELETE CASCADE ON UPDATE CASCADE;
