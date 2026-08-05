import { prisma } from '@/lib/db/prisma';

export interface PackageLimitInput {
  key: string;
  labelAr: string;
  labelEn: string;
  limitType: 'COUNT' | 'STORAGE' | 'BOOLEAN' | 'UNLIMITED' | 'CUSTOM';
  includedQuantity: number;
  resetPolicy: 'MONTHLY' | 'QUARTERLY' | 'ANNUAL' | 'SUBSCRIPTION_TERM' | 'NEVER';
  overagePolicy: 'BLOCK' | 'ALLOW_WITH_WARNING' | 'ALLOW_AND_BILL' | 'MANUAL_APPROVAL';
  overagePriceMinor: number;
  unit: string;
  visibleToClient: boolean;
}

export interface PackagePriceInput {
  billingInterval: 'MONTHLY' | 'QUARTERLY' | 'ANNUAL' | 'CUSTOM';
  currency: 'JOD' | 'SAR';
  basePriceMinor: number;
  setupFeeMinor: number;
  taxPolicy: string;
}

export interface CreatePackageInput {
  code: string;
  nameAr: string;
  nameEn: string;
  descriptionAr?: string;
  descriptionEn?: string;
  visibility?: 'PUBLIC' | 'INTERNAL';
  clientSelectable?: boolean;
}

export class PackageService {
  static async createPackage(input: CreatePackageInput) {
    return await prisma.servicePackage.create({
      data: {
        key: input.code,
        nameAr: input.nameAr,
        nameEn: input.nameEn,
        description: input.descriptionAr || input.descriptionEn || '',
        visibility: input.visibility || 'PUBLIC',
        clientSelectable: input.clientSelectable || false,
        status: 'DRAFT',
      },
    });
  }

  static async createPackageVersion(
    packageId: string,
    details: {
      publicDescription?: string;
      internalNotes?: string;
    },
    prices: PackagePriceInput[],
    limits: PackageLimitInput[]
  ) {
    return await prisma.$transaction(async (tx) => {
      const pkg = await tx.servicePackage.findUnique({ where: { id: packageId } });
      if (!pkg) throw new Error('Package not found');
      if (pkg.status === 'ARCHIVED') throw new Error('Cannot create version for archived package');

      const existingVersions = await tx.servicePackageVersion.count({ where: { packageId } });
      const versionNumber = existingVersions + 1;

      const version = await tx.servicePackageVersion.create({
        data: {
          packageId,
          versionNumber,
          effectiveDate: new Date(),
          publicDescription: details.publicDescription,
          internalNotes: details.internalNotes,
          status: 'DRAFT',
        },
      });

      // Create prices
      if (prices.length > 0) {
        await tx.packagePrice.createMany({
          data: prices.map((p) => ({
            packageVersionId: version.id,
            billingInterval: p.billingInterval,
            currency: p.currency,
            basePriceMinor: p.basePriceMinor,
            setupFeeMinor: p.setupFeeMinor,
            taxPolicy: p.taxPolicy,
            active: true,
          })),
        });
      }

      // Create limits/entitlements
      if (limits.length > 0) {
        await tx.servicePackageEntitlement.createMany({
          data: limits.map((l) => ({
            packageVersionId: version.id,
            featureKey: l.key,
            valueType: l.limitType,
            value: JSON.stringify(l), // Serialize full limit details
            isUsageMeasured: ['COUNT', 'STORAGE'].includes(l.limitType),
            clientLabel: l.labelAr,
            enforcement: l.overagePolicy === 'BLOCK' ? 'STRICT' : 'SOFT',
          })),
        });
      }

      return version;
    });
  }

  static async updateDraftPackageVersion(
    versionId: string,
    details: {
      publicDescription?: string;
      internalNotes?: string;
    },
    prices: PackagePriceInput[],
    limits: PackageLimitInput[]
  ) {
    return await prisma.$transaction(async (tx) => {
      const version = await tx.servicePackageVersion.findUnique({ where: { id: versionId } });
      if (!version) throw new Error('Version not found');
      if (version.status !== 'DRAFT') throw new Error('Cannot edit a non-draft package version');

      // Update basic fields
      await tx.servicePackageVersion.update({
        where: { id: versionId },
        data: {
          publicDescription: details.publicDescription,
          internalNotes: details.internalNotes,
        },
      });

      // Clear existing prices and limits to overwrite
      await tx.packagePrice.deleteMany({ where: { packageVersionId: versionId } });
      await tx.servicePackageEntitlement.deleteMany({ where: { packageVersionId: versionId } });

      // Recreate prices
      if (prices.length > 0) {
        await tx.packagePrice.createMany({
          data: prices.map((p) => ({
            packageVersionId: versionId,
            billingInterval: p.billingInterval,
            currency: p.currency,
            basePriceMinor: p.basePriceMinor,
            setupFeeMinor: p.setupFeeMinor,
            taxPolicy: p.taxPolicy,
            active: true,
          })),
        });
      }

      // Recreate limits
      if (limits.length > 0) {
        await tx.servicePackageEntitlement.createMany({
          data: limits.map((l) => ({
            packageVersionId: versionId,
            featureKey: l.key,
            valueType: l.limitType,
            value: JSON.stringify(l),
            isUsageMeasured: ['COUNT', 'STORAGE'].includes(l.limitType),
            clientLabel: l.labelAr,
            enforcement: l.overagePolicy === 'BLOCK' ? 'STRICT' : 'SOFT',
          })),
        });
      }

      return version;
    });
  }

  static async publishPackageVersion(packageId: string, versionId: string, actorId: string) {
    return await prisma.$transaction(async (tx) => {
      const pkg = await tx.servicePackage.findUnique({ where: { id: packageId } });
      if (!pkg) throw new Error('Package not found');
      if (pkg.status === 'ARCHIVED') throw new Error('Cannot publish version for archived package');

      const version = await tx.servicePackageVersion.findUnique({
        where: { id: versionId },
        include: { entitlements: true, PackagePrice: true },
      });
      if (!version) throw new Error('Version not found');
      if (version.packageId !== packageId) throw new Error('Version package mismatch');
      if (version.status !== 'DRAFT') throw new Error('Only draft versions can be published');

      if (version.PackagePrice.length === 0) throw new Error('Required prices exist validation failed');
      if (version.entitlements.length === 0) throw new Error('Required limits exist validation failed');

      // Supersede current published version if exists
      const currentActive = await tx.servicePackageVersion.findFirst({
        where: { packageId, status: 'PUBLISHED' },
      });

      if (currentActive) {
        await tx.servicePackageVersion.update({
          where: { id: currentActive.id },
          data: { status: 'SUPERSEDED' },
        });
      }

      // Publish the new version
      const published = await tx.servicePackageVersion.update({
        where: { id: versionId },
        data: {
          status: 'PUBLISHED',
          publishedBy: actorId,
          publishedAt: new Date(),
          effectiveDate: new Date(),
        },
      });

      // Ensure package status is ACTIVE
      if (pkg.status === 'DRAFT') {
        await tx.servicePackage.update({
          where: { id: packageId },
          data: { status: 'ACTIVE' },
        });
      }

      // Record Audit Event
      await tx.auditEvent.create({
        data: {
          eventType: 'PACKAGE_VERSION_PUBLISHED',
          actorUserId: actorId,
          resourceType: 'PACKAGE',
          resourceId: packageId,
          metadata: { versionId, versionNumber: version.versionNumber },
        },
      });

      // Create Outbox Event
      await tx.outboxEvent.create({
        data: {
          eventType: 'PACKAGE_VERSION_PUBLISHED',
          aggregateId: packageId,
          payload: { versionId, packageId, versionNumber: version.versionNumber },
        },
      });

      return published;
    });
  }

  static async archivePackage(packageId: string, actorId: string) {
    return await prisma.$transaction(async (tx) => {
      const pkg = await tx.servicePackage.findUnique({ where: { id: packageId } });
      if (!pkg) throw new Error('Package not found');

      const updated = await tx.servicePackage.update({
        where: { id: packageId },
        data: { status: 'ARCHIVED', archivedAt: new Date() },
      });

      await tx.auditEvent.create({
        data: {
          eventType: 'PACKAGE_ARCHIVED',
          actorUserId: actorId,
          resourceType: 'PACKAGE',
          resourceId: packageId,
        },
      });

      return updated;
    });
  }
}
