-- CreateEnum
CREATE TYPE "FileVisibility" AS ENUM ('PRIVATE', 'PORTFOLIO_PUBLIC');

-- AlterTable
ALTER TABLE "FileAsset" ADD COLUMN     "visibility" "FileVisibility" NOT NULL DEFAULT 'PRIVATE';
