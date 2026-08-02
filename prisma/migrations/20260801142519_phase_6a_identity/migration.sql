/*
  Warnings:

  - Added the required column `tenantId` to the `ServiceRequest` table without a default value. This is not possible if the table is not empty.
  - Added the required column `title` to the `ServiceRequest` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ChallengePurpose" AS ENUM ('EMAIL_VERIFICATION', 'PASSWORD_RESET', 'ACCOUNT_LINKING', 'EMAIL_CHANGE');

-- AlterTable
ALTER TABLE "ServiceRequest" ADD COLUMN     "category" TEXT NOT NULL DEFAULT 'OTHER',
ADD COLUMN     "tenantId" TEXT NOT NULL,
ADD COLUMN     "title" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Session" ADD COLUMN     "mfaAssuranceExpiresAt" TIMESTAMP(3),
ADD COLUMN     "mfaVerifiedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "ExternalIdentity" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "providerSubject" TEXT NOT NULL,
    "emailAtLinkTime" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastAuthenticatedAt" TIMESTAMP(3),

    CONSTRAINT "ExternalIdentity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PasswordCredential" (
    "userId" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "algorithmVersion" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "passwordChangedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "failedAttemptVersion" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "PasswordCredential_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "SecurityChallenge" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "purpose" "ChallengePurpose" NOT NULL,
    "emailHash" TEXT,
    "otpDigest" TEXT,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "resendAvailableAt" TIMESTAMP(3) NOT NULL,
    "attemptCount" INTEGER NOT NULL DEFAULT 0,
    "maxAttempts" INTEGER NOT NULL DEFAULT 5,
    "consumedAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "riskContext" JSONB,
    "idempotencyKey" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SecurityChallenge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuthenticationAttempt" (
    "id" TEXT NOT NULL,
    "emailHash" TEXT,
    "ipHash" TEXT,
    "deviceSessionId" TEXT,
    "route" TEXT NOT NULL,
    "userAgent" TEXT,
    "success" BOOLEAN NOT NULL,
    "failureReason" TEXT,
    "riskScore" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuthenticationAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeviceSession" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "ipHash" TEXT,
    "userAgent" TEXT,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DeviceSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AccountSecurityState" (
    "userId" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "suspiciousRisk" BOOLEAN NOT NULL DEFAULT false,
    "lockedUntil" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AccountSecurityState_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "SecurityEvent" (
    "id" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "severity" TEXT NOT NULL DEFAULT 'INFO',
    "riskScore" INTEGER NOT NULL DEFAULT 0,
    "ruleId" TEXT,
    "requestId" TEXT,
    "userId" TEXT,
    "tenantId" TEXT,
    "sessionId" TEXT,
    "deviceSessionId" TEXT,
    "ipHash" TEXT,
    "userAgent" TEXT,
    "verifiedPhoneHash" TEXT,
    "route" TEXT,
    "httpMethod" TEXT,
    "sanitizedEvidence" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),
    "relatedBlockId" TEXT,

    CONSTRAINT "SecurityEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OidcLoginTransaction" (
    "id" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "stateDigest" TEXT NOT NULL,
    "nonce" TEXT,
    "codeVerifier" TEXT,
    "deviceSessionId" TEXT,
    "returnPath" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "consumedAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "requestId" TEXT,

    CONSTRAINT "OidcLoginTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PendingRegistration" (
    "id" TEXT NOT NULL,
    "emailHash" TEXT NOT NULL,
    "encryptedPayload" TEXT NOT NULL,
    "cipherVersion" TEXT NOT NULL,
    "keyVersion" TEXT NOT NULL,
    "iv" TEXT NOT NULL,
    "authTag" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "termsVersion" TEXT NOT NULL,
    "privacyVersion" TEXT NOT NULL,
    "idempotencyKey" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "challengeId" TEXT,

    CONSTRAINT "PendingRegistration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuthenticationBlock" (
    "id" TEXT NOT NULL,
    "scopeType" TEXT NOT NULL,
    "scopeDigest" TEXT NOT NULL,
    "accountId" TEXT,
    "deviceSessionId" TEXT,
    "route" TEXT,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "blockedUntil" TIMESTAMP(3) NOT NULL,
    "severity" TEXT NOT NULL,
    "reasonCategory" TEXT NOT NULL,
    "sourceEventId" TEXT,
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "AuthenticationBlock_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ExternalIdentity_userId_idx" ON "ExternalIdentity"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "ExternalIdentity_provider_providerSubject_key" ON "ExternalIdentity"("provider", "providerSubject");

-- CreateIndex
CREATE UNIQUE INDEX "SecurityChallenge_idempotencyKey_key" ON "SecurityChallenge"("idempotencyKey");

-- CreateIndex
CREATE INDEX "SecurityChallenge_emailHash_idx" ON "SecurityChallenge"("emailHash");

-- CreateIndex
CREATE INDEX "SecurityChallenge_userId_purpose_idx" ON "SecurityChallenge"("userId", "purpose");

-- CreateIndex
CREATE INDEX "AuthenticationAttempt_emailHash_createdAt_idx" ON "AuthenticationAttempt"("emailHash", "createdAt");

-- CreateIndex
CREATE INDEX "AuthenticationAttempt_ipHash_createdAt_idx" ON "AuthenticationAttempt"("ipHash", "createdAt");

-- CreateIndex
CREATE INDEX "AuthenticationAttempt_deviceSessionId_createdAt_idx" ON "AuthenticationAttempt"("deviceSessionId", "createdAt");

-- CreateIndex
CREATE INDEX "DeviceSession_userId_idx" ON "DeviceSession"("userId");

-- CreateIndex
CREATE INDEX "SecurityEvent_userId_idx" ON "SecurityEvent"("userId");

-- CreateIndex
CREATE INDEX "SecurityEvent_ipHash_idx" ON "SecurityEvent"("ipHash");

-- CreateIndex
CREATE INDEX "SecurityEvent_tenantId_idx" ON "SecurityEvent"("tenantId");

-- CreateIndex
CREATE INDEX "SecurityEvent_createdAt_idx" ON "SecurityEvent"("createdAt");

-- CreateIndex
CREATE INDEX "OidcLoginTransaction_provider_stateDigest_idx" ON "OidcLoginTransaction"("provider", "stateDigest");

-- CreateIndex
CREATE UNIQUE INDEX "PendingRegistration_emailHash_key" ON "PendingRegistration"("emailHash");

-- CreateIndex
CREATE UNIQUE INDEX "PendingRegistration_idempotencyKey_key" ON "PendingRegistration"("idempotencyKey");

-- CreateIndex
CREATE INDEX "PendingRegistration_emailHash_idx" ON "PendingRegistration"("emailHash");

-- CreateIndex
CREATE INDEX "AuthenticationBlock_scopeType_scopeDigest_idx" ON "AuthenticationBlock"("scopeType", "scopeDigest");

-- CreateIndex
CREATE INDEX "AuthenticationBlock_accountId_idx" ON "AuthenticationBlock"("accountId");

-- CreateIndex
CREATE INDEX "ServiceRequest_tenantId_idx" ON "ServiceRequest"("tenantId");

-- AddForeignKey
ALTER TABLE "ExternalIdentity" ADD CONSTRAINT "ExternalIdentity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PasswordCredential" ADD CONSTRAINT "PasswordCredential_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SecurityChallenge" ADD CONSTRAINT "SecurityChallenge_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeviceSession" ADD CONSTRAINT "DeviceSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AccountSecurityState" ADD CONSTRAINT "AccountSecurityState_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServiceRequest" ADD CONSTRAINT "ServiceRequest_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
