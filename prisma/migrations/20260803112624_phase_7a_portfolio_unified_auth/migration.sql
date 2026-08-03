-- CreateEnum
CREATE TYPE "PortfolioCategory" AS ENUM ('WEBSITE', 'UI_UX', 'BRAND_IDENTITY', 'SOCIAL_MEDIA', 'MOBILE_APP', 'MARKETING_CAMPAIGN', 'GRAPHIC_DESIGN', 'OTHER');

-- CreateEnum
CREATE TYPE "FileAssetPurpose" AS ENUM ('PRIVATE', 'PORTFOLIO_PUBLIC');

-- CreateTable
CREATE TABLE "PortfolioProject" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT,
    "shortDescriptionAr" TEXT NOT NULL,
    "shortDescriptionEn" TEXT,
    "fullDescriptionAr" TEXT,
    "fullDescriptionEn" TEXT,
    "category" "PortfolioCategory" NOT NULL,
    "coverImageId" TEXT,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "clientName" TEXT,
    "projectYear" INTEGER,
    "externalUrl" TEXT,
    "behanceUrl" TEXT,
    "serviceTags" TEXT[],
    "seoTitleAr" TEXT,
    "seoTitleEn" TEXT,
    "seoDescriptionAr" TEXT,
    "seoDescriptionEn" TEXT,
    "publishedAt" TIMESTAMP(3),
    "archivedAt" TIMESTAMP(3),
    "createdByUserId" TEXT,
    "updatedByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PortfolioProject_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PortfolioImage" (
    "id" TEXT NOT NULL,
    "portfolioProjectId" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "captionAr" TEXT,
    "captionEn" TEXT,
    "altTextAr" TEXT NOT NULL,
    "altTextEn" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "purpose" "FileAssetPurpose" NOT NULL DEFAULT 'PORTFOLIO_PUBLIC',
    "uploadedByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PortfolioImage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PortfolioProject_slug_key" ON "PortfolioProject"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "PortfolioProject_coverImageId_key" ON "PortfolioProject"("coverImageId");

-- CreateIndex
CREATE INDEX "PortfolioProject_published_featured_idx" ON "PortfolioProject"("published", "featured");

-- CreateIndex
CREATE INDEX "PortfolioProject_category_idx" ON "PortfolioProject"("category");

-- CreateIndex
CREATE INDEX "PortfolioProject_displayOrder_idx" ON "PortfolioProject"("displayOrder");

-- CreateIndex
CREATE INDEX "PortfolioImage_portfolioProjectId_idx" ON "PortfolioImage"("portfolioProjectId");

-- CreateIndex
CREATE UNIQUE INDEX "PortfolioImage_portfolioProjectId_displayOrder_key" ON "PortfolioImage"("portfolioProjectId", "displayOrder");

-- AddForeignKey
ALTER TABLE "PortfolioProject" ADD CONSTRAINT "PortfolioProject_coverImageId_fkey" FOREIGN KEY ("coverImageId") REFERENCES "PortfolioImage"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PortfolioProject" ADD CONSTRAINT "PortfolioProject_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PortfolioProject" ADD CONSTRAINT "PortfolioProject_updatedByUserId_fkey" FOREIGN KEY ("updatedByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PortfolioImage" ADD CONSTRAINT "PortfolioImage_portfolioProjectId_fkey" FOREIGN KEY ("portfolioProjectId") REFERENCES "PortfolioProject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PortfolioImage" ADD CONSTRAINT "PortfolioImage_uploadedByUserId_fkey" FOREIGN KEY ("uploadedByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
