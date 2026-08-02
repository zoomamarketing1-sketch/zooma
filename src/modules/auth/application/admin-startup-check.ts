import { prisma } from '@/lib/db/prisma';

export async function validateAdminConfiguration(): Promise<void> {
  const internalTenantId = process.env.ZOOMA_INTERNAL_TENANT_ID;

  if (!internalTenantId) {
    throw new Error('Startup Configuration Error: ZOOMA_INTERNAL_TENANT_ID is missing from environment variables.');
  }

  const tenant = await prisma.tenant.findUnique({
    where: { id: internalTenantId },
  });

  if (!tenant) {
    throw new Error(`Startup Configuration Error: Internal tenant with ID ${internalTenantId} does not exist in the database.`);
  }

  if (tenant.kind !== 'INTERNAL') {
    throw new Error(`Startup Configuration Error: Tenant with ID ${internalTenantId} is not of kind 'INTERNAL'.`);
  }
}
