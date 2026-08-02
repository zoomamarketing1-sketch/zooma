-- CreateTable
CREATE TABLE "ServicePackage" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameAr" TEXT NOT NULL,
    "description" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "visibility" TEXT NOT NULL DEFAULT 'PUBLIC',
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "clientSelectable" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "archivedAt" TIMESTAMP(3),

    CONSTRAINT "ServicePackage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ServicePackageVersion" (
    "id" TEXT NOT NULL,
    "packageId" TEXT NOT NULL,
    "versionNumber" INTEGER NOT NULL,
    "effectiveDate" TIMESTAMP(3) NOT NULL,
    "currency" TEXT,
    "priceSnapshot" DECIMAL(10,2),
    "billingInterval" TEXT,
    "publicDescription" TEXT,
    "internalNotes" TEXT,
    "publishedBy" TEXT,
    "publishedAt" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'DRAFT',

    CONSTRAINT "ServicePackageVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ServicePackageEntitlement" (
    "id" TEXT NOT NULL,
    "packageVersionId" TEXT NOT NULL,
    "featureKey" TEXT NOT NULL,
    "valueType" TEXT NOT NULL DEFAULT 'BOOLEAN',
    "value" TEXT NOT NULL,
    "isUsageMeasured" BOOLEAN NOT NULL DEFAULT false,
    "clientLabel" TEXT,
    "enforcement" TEXT NOT NULL DEFAULT 'STRICT',

    CONSTRAINT "ServicePackageEntitlement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClientPackageAssignment" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "packageVersionId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "effectiveStart" TIMESTAMP(3) NOT NULL,
    "effectiveEnd" TIMESTAMP(3),
    "scheduledActivation" BOOLEAN NOT NULL DEFAULT false,
    "source" TEXT NOT NULL DEFAULT 'ADMIN',
    "reason" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdBy" TEXT,
    "changedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ClientPackageAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClientEntitlementOverride" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "featureKey" TEXT NOT NULL,
    "overrideValue" TEXT NOT NULL,
    "effectiveStart" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiration" TIMESTAMP(3),
    "reason" TEXT,
    "createdBy" TEXT,
    "approvedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClientEntitlementOverride_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PackageUsageRecord" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "featureKey" TEXT NOT NULL,
    "usagePeriodStart" TIMESTAMP(3) NOT NULL,
    "usagePeriodEnd" TIMESTAMP(3) NOT NULL,
    "consumedQuantity" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "reservedQuantity" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "version" INTEGER NOT NULL DEFAULT 1,
    "lastUpdatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PackageUsageRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PackageUsageEvent" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "featureKey" TEXT NOT NULL,
    "usagePeriod" TEXT NOT NULL,
    "quantity" DECIMAL(10,2) NOT NULL,
    "eventType" TEXT NOT NULL,
    "idempotencyKey" TEXT NOT NULL,
    "relatedEntity" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PackageUsageEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PackageChangeEvent" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "assignmentId" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "oldVersionId" TEXT,
    "newVersionId" TEXT,
    "reason" TEXT,
    "changedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PackageChangeEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExportJob" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "requestedBy" TEXT NOT NULL,
    "exportType" TEXT NOT NULL,
    "format" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'QUEUED',
    "authorizedScope" JSONB NOT NULL,
    "validatedFilters" JSONB NOT NULL,
    "schemaVersion" TEXT NOT NULL,
    "redactionPolicyVersion" TEXT NOT NULL,
    "idempotencyKey" TEXT NOT NULL,
    "attemptCount" INTEGER NOT NULL DEFAULT 0,
    "retryAfter" TIMESTAMP(3),
    "processingLeaseUntil" TIMESTAMP(3),
    "rowCount" INTEGER NOT NULL DEFAULT 0,
    "failureCategory" TEXT,
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "failedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ExportJob_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExportArtifact" (
    "id" TEXT NOT NULL,
    "exportJobId" TEXT NOT NULL,
    "fileAssetId" TEXT NOT NULL,
    "contentDigest" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "ExportArtifact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExportDownloadEvent" (
    "id" TEXT NOT NULL,
    "exportJobId" TEXT NOT NULL,
    "artifactId" TEXT NOT NULL,
    "downloadingUserId" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "downloadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "safeRequestContext" JSONB,

    CONSTRAINT "ExportDownloadEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClientIntelligenceSnapshot" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "snapshotKey" TEXT NOT NULL,
    "snapshotDate" TIMESTAMP(3) NOT NULL,
    "calculationVersion" TEXT NOT NULL,
    "schemaVersion" TEXT NOT NULL,
    "healthBand" TEXT NOT NULL,
    "engagementScore" INTEGER NOT NULL DEFAULT 0,
    "deliveryScore" INTEGER NOT NULL DEFAULT 0,
    "paymentScore" INTEGER,
    "metricPayload" JSONB NOT NULL,
    "explanationPayload" JSONB NOT NULL,
    "sourceDataCutoff" TIMESTAMP(3) NOT NULL,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "refreshAfter" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ClientIntelligenceSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ServicePackage_key_key" ON "ServicePackage"("key");

-- CreateIndex
CREATE UNIQUE INDEX "ServicePackageVersion_packageId_versionNumber_key" ON "ServicePackageVersion"("packageId", "versionNumber");

-- CreateIndex
CREATE UNIQUE INDEX "ServicePackageEntitlement_packageVersionId_featureKey_key" ON "ServicePackageEntitlement"("packageVersionId", "featureKey");

-- CreateIndex
CREATE INDEX "ClientPackageAssignment_tenantId_status_idx" ON "ClientPackageAssignment"("tenantId", "status");

-- CreateIndex
CREATE INDEX "ClientEntitlementOverride_tenantId_featureKey_idx" ON "ClientEntitlementOverride"("tenantId", "featureKey");

-- CreateIndex
CREATE UNIQUE INDEX "PackageUsageRecord_tenantId_featureKey_usagePeriodStart_usa_key" ON "PackageUsageRecord"("tenantId", "featureKey", "usagePeriodStart", "usagePeriodEnd");

-- CreateIndex
CREATE UNIQUE INDEX "PackageUsageEvent_idempotencyKey_key" ON "PackageUsageEvent"("idempotencyKey");

-- CreateIndex
CREATE INDEX "PackageUsageEvent_tenantId_featureKey_idx" ON "PackageUsageEvent"("tenantId", "featureKey");

-- CreateIndex
CREATE INDEX "PackageChangeEvent_tenantId_assignmentId_idx" ON "PackageChangeEvent"("tenantId", "assignmentId");

-- CreateIndex
CREATE UNIQUE INDEX "ExportJob_idempotencyKey_key" ON "ExportJob"("idempotencyKey");

-- CreateIndex
CREATE INDEX "ExportJob_tenantId_requestedBy_idx" ON "ExportJob"("tenantId", "requestedBy");

-- CreateIndex
CREATE INDEX "ExportJob_status_processingLeaseUntil_idx" ON "ExportJob"("status", "processingLeaseUntil");

-- CreateIndex
CREATE UNIQUE INDEX "ExportArtifact_fileAssetId_key" ON "ExportArtifact"("fileAssetId");

-- CreateIndex
CREATE INDEX "ExportArtifact_exportJobId_idx" ON "ExportArtifact"("exportJobId");

-- CreateIndex
CREATE INDEX "ExportDownloadEvent_exportJobId_idx" ON "ExportDownloadEvent"("exportJobId");

-- CreateIndex
CREATE INDEX "ExportDownloadEvent_tenantId_downloadingUserId_idx" ON "ExportDownloadEvent"("tenantId", "downloadingUserId");

-- CreateIndex
CREATE INDEX "ClientIntelligenceSnapshot_tenantId_generatedAt_idx" ON "ClientIntelligenceSnapshot"("tenantId", "generatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "ClientIntelligenceSnapshot_tenantId_snapshotKey_key" ON "ClientIntelligenceSnapshot"("tenantId", "snapshotKey");

-- AddForeignKey
ALTER TABLE "ServicePackageVersion" ADD CONSTRAINT "ServicePackageVersion_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "ServicePackage"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServicePackageEntitlement" ADD CONSTRAINT "ServicePackageEntitlement_packageVersionId_fkey" FOREIGN KEY ("packageVersionId") REFERENCES "ServicePackageVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClientPackageAssignment" ADD CONSTRAINT "ClientPackageAssignment_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClientPackageAssignment" ADD CONSTRAINT "ClientPackageAssignment_packageVersionId_fkey" FOREIGN KEY ("packageVersionId") REFERENCES "ServicePackageVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClientEntitlementOverride" ADD CONSTRAINT "ClientEntitlementOverride_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PackageUsageRecord" ADD CONSTRAINT "PackageUsageRecord_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExportJob" ADD CONSTRAINT "ExportJob_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExportArtifact" ADD CONSTRAINT "ExportArtifact_exportJobId_fkey" FOREIGN KEY ("exportJobId") REFERENCES "ExportJob"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExportArtifact" ADD CONSTRAINT "ExportArtifact_fileAssetId_fkey" FOREIGN KEY ("fileAssetId") REFERENCES "FileAsset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExportDownloadEvent" ADD CONSTRAINT "ExportDownloadEvent_exportJobId_fkey" FOREIGN KEY ("exportJobId") REFERENCES "ExportJob"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClientIntelligenceSnapshot" ADD CONSTRAINT "ClientIntelligenceSnapshot_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
CREATE UNIQUE INDEX "ClientPackageAssignment_active_idx" ON "ClientPackageAssignment"("tenantId") WHERE "status" = 'ACTIVE';
