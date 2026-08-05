-- AlterTable
ALTER TABLE "OutboxEvent" ADD COLUMN     "purpose" TEXT;

-- CreateTable
CREATE TABLE "MfaPreAuthTransaction" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "workspace" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MfaPreAuthTransaction_pkey" PRIMARY KEY ("id")
);
