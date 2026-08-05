import { prisma } from '@/lib/db/prisma';
import { PortalDtoMapper, ClientPortalProjectDto, ClientPortalInvoiceDto, ClientPortalSubscriptionDto, ClientPortalPackageDto, ClientPortalWebsiteDto } from './portal-dto-mapper';

export class PortalService {
  static async getPortalDashboardData(tenantId: string) {
    const [projects, subscription, assignment, invoices, website] = await Promise.all([
      prisma.project.findMany({
        where: { tenantId, deletedAt: null },
        orderBy: { updatedAt: 'desc' },
        take: 5
      }),
      prisma.subscription.findFirst({
        where: { tenantId, status: { in: ['ACTIVE', 'TRIALING', 'PAST_DUE'] } }
      }),
      prisma.clientPackageAssignment.findFirst({
        where: { tenantId, status: 'ACTIVE' },
        include: { packageVersion: { include: { package: true } } }
      }),
      prisma.invoice.findMany({
        where: { tenantId, status: { in: ['DRAFT', 'OPEN'] } },
        orderBy: { dueDate: 'asc' },
        take: 5
      }),
      prisma.website.findFirst({
        where: { tenantId, deletedAt: null }
      })
    ]);

    return {
      projects: projects.map(PortalDtoMapper.toProjectDto),
      subscription: subscription ? PortalDtoMapper.toSubscriptionDto(subscription) : null,
      packageAssignment: assignment ? PortalDtoMapper.toPackageDto(assignment) : null,
      outstandingInvoices: invoices.map(PortalDtoMapper.toInvoiceDto),
      website: website ? PortalDtoMapper.toWebsiteDto(website) : null,
    };
  }

  static async getPortalProjects(tenantId: string): Promise<ClientPortalProjectDto[]> {
    const projects = await prisma.project.findMany({
      where: { tenantId, deletedAt: null },
      orderBy: { createdAt: 'desc' }
    });
    return projects.map(PortalDtoMapper.toProjectDto);
  }

  static async getPortalProjectDetails(tenantId: string, projectId: string) {
    const project = await prisma.project.findFirst({
      where: { id: projectId, tenantId, deletedAt: null },
      include: {
        deliverables: {
          where: { status: { in: ['READY_FOR_CLIENT', 'CLIENT_REVIEW', 'CLIENT_CHANGES_REQUESTED', 'APPROVED'] } },
          orderBy: { createdAt: 'desc' }
        },
        workAssignments: {
          include: { members: { include: { employee: true } } }
        }
      }
    });

    if (!project) return null;

    return {
      project: PortalDtoMapper.toProjectDto(project),
      // Only include safe deliverable fields
      deliverables: project.deliverables.map(d => ({
        id: d.id,
        title: d.title,
        status: d.status,
        createdAt: d.createdAt,
      })),
      // Hide assigned staff details if necessary, or just basic info
      assignedStaff: project.workAssignments.flatMap(w => 
        w.members.map(m => ({
          id: m.employee.id,
          name: m.employee.name,
        }))
      )
    };
  }

  static async getPortalBillingData(tenantId: string) {
    const [subscription, assignment, invoices] = await Promise.all([
      prisma.subscription.findFirst({
        where: { tenantId },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.clientPackageAssignment.findFirst({
        where: { tenantId, status: 'ACTIVE' },
        include: { packageVersion: { include: { package: true } } }
      }),
      prisma.invoice.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' }
      })
    ]);

    return {
      subscription: subscription ? PortalDtoMapper.toSubscriptionDto(subscription) : null,
      packageAssignment: assignment ? PortalDtoMapper.toPackageDto(assignment) : null,
      invoices: invoices.map(PortalDtoMapper.toInvoiceDto),
    };
  }
}
