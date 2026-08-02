-- CreateTable
CREATE TABLE "TestSuiteLease" (
    "id" TEXT NOT NULL,
    "suiteName" TEXT NOT NULL,
    "runId" TEXT NOT NULL,
    "acquiredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "ownerToken" TEXT NOT NULL,

    CONSTRAINT "TestSuiteLease_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TestSuiteLease_suiteName_key" ON "TestSuiteLease"("suiteName");
