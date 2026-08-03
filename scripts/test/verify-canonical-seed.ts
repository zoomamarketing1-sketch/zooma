import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Verifying canonical seed...');
  const tenant = await prisma.tenant.create({ data: { name: 'Seed Test Tenant', slug: 'seed-test-tenant-1', kind: 'CLIENT' } });
  const user = await prisma.user.create({ data: { name: 'Seed Test User', email: 'seedtest@example.com' } });
  const conversation = await prisma.conversation.create({ data: { tenantId: tenant.id, subject: 'Test Conv' } });
  const message = await prisma.conversationMessage.create({ data: { conversationId: conversation.id, authorUserId: user.id, authorTenantId: tenant.id, sanitizedBody: 'Hello', idempotencyKey: 'verify-1' } });
  
  const project = await prisma.project.create({ data: { tenantId: tenant.id, name: 'Test Proj', status: 'ACTIVE' } });
  const task = await prisma.task.create({ data: { tenantId: tenant.id, projectId: project.id, title: 'Test Task' } });
  const assignment = await prisma.workAssignment.create({ data: { taskId: task.id } });
  
  const invoice = await prisma.invoice.create({ data: { tenantId: tenant.id, number: 'INV-TEST-1', total: 100, status: 'PENDING', dueDate: new Date() } });
  const audit = await prisma.auditEvent.create({ data: { eventType: 'TEST', resourceType: 'User', resourceId: user.id } });
  const sec = await prisma.securityEvent.create({ data: { eventType: 'TEST_SEC' } });

  console.log('Created dummy records. Now run prisma db seed.');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
}).finally(() => prisma.$disconnect());
