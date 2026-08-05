import { Project, Invoice, Subscription, ServicePackage, ServicePackageVersion, ClientPackageAssignment, Website } from '@prisma/client';

export type ClientPortalProjectDto = {
  id: string;
  name: string;
  description: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
};

export type ClientPortalInvoiceDto = {
  id: string;
  number: string;
  total: number;
  currency: string;
  status: string;
  dueDate: Date | null;
  createdAt: Date;
};

export type ClientPortalSubscriptionDto = {
  id: string;
  status: string;
  currentPeriodEnd: Date;
  currentPeriodStart: Date;
};

export type ClientPortalPackageDto = {
  id: string;
  nameEn: string;
  nameAr: string;
  description: string | null;
  publicDescription: string | null;
  status: string;
  assignedAt: Date;
};

export type ClientPortalWebsiteDto = {
  id: string;
  domain: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
};

export class PortalDtoMapper {
  static toProjectDto(project: Project): ClientPortalProjectDto {
    return {
      id: project.id,
      name: project.name,
      description: project.description,
      status: project.status,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
    };
  }

  static toInvoiceDto(invoice: Invoice): ClientPortalInvoiceDto {
    const divisor = invoice.currency === 'JOD' ? 1000 : 100;
    return {
      id: invoice.id,
      number: invoice.invoiceNumber || '',
      total: invoice.totalMinor / divisor,
      currency: invoice.currency,
      status: invoice.status,
      dueDate: invoice.dueDate,
      createdAt: invoice.createdAt,
    };
  }

  static toSubscriptionDto(sub: Subscription): ClientPortalSubscriptionDto {
    return {
      id: sub.id,
      status: sub.status,
      currentPeriodStart: sub.currentPeriodStart,
      currentPeriodEnd: sub.currentPeriodEnd,
    };
  }

  static toPackageDto(assignment: ClientPackageAssignment & { packageVersion: ServicePackageVersion & { package: ServicePackage } }): ClientPortalPackageDto {
    return {
      id: assignment.id,
      nameEn: assignment.packageVersion.package.nameEn,
      nameAr: assignment.packageVersion.package.nameAr,
      description: assignment.packageVersion.package.description,
      publicDescription: assignment.packageVersion.publicDescription,
      status: assignment.status,
      assignedAt: assignment.effectiveStart,
    };
  }

  static toWebsiteDto(website: Website): ClientPortalWebsiteDto {
    return {
      id: website.id,
      domain: website.domain,
      status: website.status,
      createdAt: website.createdAt,
      updatedAt: website.updatedAt,
    };
  }
}
