-- CreateTable
CREATE TABLE "TestDatabaseMarker" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "env" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TestDatabaseMarker_pkey" PRIMARY KEY ("key")
);
