-- CreateEnum
CREATE TYPE "TenantKind" AS ENUM ('INTERNAL', 'CLIENT');

-- AlterTable
ALTER TABLE "Tenant" ADD COLUMN     "kind" "TenantKind" NOT NULL DEFAULT 'CLIENT';

