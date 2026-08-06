import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { assertSafeTestDatabase } from './database-safety';

const prisma = new PrismaClient();

async function main() {
  const runId = process.env.TEST_RUN_ID;
  const suite = process.env.TEST_SUITE;
  
  if (!runId || !suite || suite !== 'playwright') {
    throw new Error('E2E seed requires TEST_SUITE=playwright and TEST_RUN_ID');
  }

  await assertSafeTestDatabase(prisma, suite, runId);
  console.log(`Starting E2E seed for run: ${runId}`);

  const existingAdmin = await prisma.user.findFirst({
    where: { email: `admin_${runId}@demo.zooma.local` }
  });
  if (existingAdmin) {
    console.log(`Database already seeded for run: ${runId}. Skipping.`);
    return;
  }

  // Canonical Roles
  const ownerRole = await prisma.role.findFirst({ where: { name: 'CLIENT_OWNER' } });
  const memberRole = await prisma.role.findFirst({ where: { name: 'CLIENT_MEMBER' } });
  const superAdminRole = await prisma.role.findFirst({ where: { name: 'SUPER_ADMIN' } });
  const opsManagerRole = await prisma.role.findFirst({ where: { name: 'OPERATIONS_MANAGER' } });
  const salesManagerRole = await prisma.role.findFirst({ where: { name: 'SALES_MANAGER' } });
  const devSupportRole = await prisma.role.findFirst({ where: { name: 'DEVELOPER_SUPPORT' } });
  
  if (!ownerRole || !memberRole || !superAdminRole || !opsManagerRole || !salesManagerRole || !devSupportRole) {
    throw new Error('Canonical roles not found! Run prisma db seed first.');
  }

  const basicPlan = await prisma.plan.create({
    data: { name: `Demo Plan ${runId}`, price: 5000.0, currency: 'SAR', active: true }
  });

  // Internal Tenant
  let zoomaTenant = process.env.ZOOMA_INTERNAL_TENANT_ID 
    ? await prisma.tenant.findUnique({ where: { id: process.env.ZOOMA_INTERNAL_TENANT_ID } })
    : null;
  if (!zoomaTenant) {
    zoomaTenant = await prisma.tenant.findFirst({ where: { kind: 'INTERNAL' } });
  }
  if (!zoomaTenant) {
    zoomaTenant = await prisma.tenant.create({
      data: { name: 'ZOOMA Internal (Demo)', slug: `zooma-internal-${runId}`, kind: 'INTERNAL' }
    });
  }

  const { hashPassword } = await import('@/modules/auth/application/password-service');
  const hashed = await hashPassword('Password123!');

  const adminUser = await prisma.user.create({ data: { email: `admin_${runId}@demo.zooma.local`, name: 'Demo Admin', passwordCredential: { create: { passwordHash: hashed } } } });
  const opsUser = await prisma.user.create({ data: { email: `ops_${runId}@demo.zooma.local`, name: 'Demo Ops Manager' } });
  const salesUser = await prisma.user.create({ data: { email: `sales_${runId}@demo.zooma.local`, name: 'Demo Sales Manager' } });
  const supportUser = await prisma.user.create({ data: { email: `support_${runId}@demo.zooma.local`, name: 'Demo Support' } });

  await prisma.membership.createMany({
    data: [
      { userId: adminUser.id, tenantId: zoomaTenant.id },
      { userId: opsUser.id, tenantId: zoomaTenant.id },
      { userId: salesUser.id, tenantId: zoomaTenant.id },
      { userId: supportUser.id, tenantId: zoomaTenant.id }
    ]
  });

  const getInternalMembership = async (userId: string) => await prisma.membership.findFirstOrThrow({ where: { userId, tenantId: zoomaTenant!.id } });

  await prisma.membershipRole.createMany({
    data: [
      { membershipId: (await getInternalMembership(adminUser.id)).id, roleId: superAdminRole.id },
      { membershipId: (await getInternalMembership(opsUser.id)).id, roleId: opsManagerRole.id },
      { membershipId: (await getInternalMembership(salesUser.id)).id, roleId: salesManagerRole.id },
      { membershipId: (await getInternalMembership(supportUser.id)).id, roleId: devSupportRole.id }
    ]
  });

  const employeeRole = await prisma.role.findFirst({ where: { name: 'EMPLOYEE' } });
  const designerRole = await prisma.role.findFirst({ where: { name: 'DESIGNER' } });

  if (employeeRole && designerRole) {
    const employeeUser = await prisma.user.create({ data: { email: `employee1_${runId}@zooma.local`, name: 'Employee 1', passwordCredential: { create: { passwordHash: hashed } } } });
    const designerUser = await prisma.user.create({ data: { email: `designer1_${runId}@zooma.local`, name: 'Designer 1', passwordCredential: { create: { passwordHash: hashed } } } });
    
    await prisma.membership.create({ data: { userId: employeeUser.id, tenantId: zoomaTenant.id, active: true, roles: { create: { roleId: employeeRole.id } } } });
    await prisma.membership.create({ data: { userId: designerUser.id, tenantId: zoomaTenant.id, active: true, roles: { create: { roleId: designerRole.id } } } });
  }

  // CRM Data
  await prisma.lead.create({ data: { tenantId: zoomaTenant.id, contactName: 'Acme Corp Lead', email: `lead_${runId}@acme.com`, phone: '+966500000001', status: 'NEW', companyName: 'Acme Corp' } });
  await prisma.lead.create({ data: { tenantId: zoomaTenant.id, contactName: 'Stark Industries', email: `stark_${runId}@stark.com`, status: 'QUALIFIED', companyName: 'Stark Industries' } });
  await prisma.lead.create({ data: { tenantId: zoomaTenant.id, contactName: 'Wayne Enterprises', email: `bruce_${runId}@wayne.com`, status: 'CONVERTED', companyName: 'Wayne Enterprises' } });

  const opportunity = await prisma.opportunity.create({ data: { tenantId: zoomaTenant.id, title: 'Acme Corp Website Revamp', estimatedValueMinor: 1500000, status: 'OPEN' } });
  const quoteNumber = `Q-2026-${String(Date.now()).slice(-6)}`
  const quote = await prisma.quote.create({
    data: {
      tenantId: zoomaTenant.id,
      opportunityId: opportunity.id,
      quoteNumber,
      status: 'DRAFT',
      currency: 'SAR',
      assignedAgentId: adminUser.id,
      createdByUserId: adminUser.id,
    }
  });

  const version = await prisma.quoteVersion.create({
    data: {
      quoteId: quote.id,
      versionNumber: 1,
      subtotalMinor: 1500000,
      discountMinor: 0,
      taxMinor: 0,
      totalMinor: 1500000,
      currency: 'SAR',
      createdByUserId: adminUser.id,
      lineItems: {
        create: [
          { descriptionAr: 'تصميم الموقع', descriptionEn: 'Website Design', quantity: 1, unitPriceMinor: 1000000, totalMinor: 1000000, position: 0 },
          { descriptionAr: 'تهيئة محركات البحث', descriptionEn: 'SEO Setup', quantity: 1, unitPriceMinor: 500000, totalMinor: 500000, position: 1 }
        ]
      }
    }
  });

  await prisma.quote.update({
    where: { id: quote.id },
    data: { currentVersionId: version.id }
  });

  // 2. Client Tenants
  const clientATenant = await prisma.tenant.create({ data: { name: `Client A`, slug: `demo-client-1-${runId}` } });
  const ownerA = await prisma.user.create({ data: { email: `owner1_${runId}@demo.client.local`, name: `Client 1 Owner` } });
  const memberA = await prisma.user.create({ data: { email: `member1_${runId}@demo.client.local`, name: `Client 1 Member` } });
  await prisma.membership.create({ data: { userId: ownerA.id, tenantId: clientATenant.id, roles: { create: { roleId: ownerRole.id } } } });
  await prisma.membership.create({ data: { userId: memberA.id, tenantId: clientATenant.id, roles: { create: { roleId: memberRole.id } } } });

  const clientBTenant = await prisma.tenant.create({ data: { name: `Client B`, slug: `demo-client-2-${runId}` } });
  const ownerB = await prisma.user.create({ data: { email: `owner2_${runId}@demo.client.local`, name: `Client 2 Owner` } });
  const memberB = await prisma.user.create({ data: { email: `member2_${runId}@demo.client.local`, name: `Client 2 Member` } });
  await prisma.membership.create({ data: { userId: ownerB.id, tenantId: clientBTenant.id, roles: { create: { roleId: ownerRole.id } } } });
  await prisma.membership.create({ data: { userId: memberB.id, tenantId: clientBTenant.id, roles: { create: { roleId: memberRole.id } } } });

  // Ensure static owner_a exists for tests
  const staticOwner = await prisma.user.upsert({
    where: { email: `owner_a@clienta.zooma.local` },
    create: { email: `owner_a@clienta.zooma.local`, name: 'Owner A Static', passwordCredential: { create: { passwordHash: hashed } } },
    update: { passwordCredential: { upsert: { create: { passwordHash: hashed }, update: { passwordHash: hashed } } } }
  });
  
  const existingMembership = await prisma.membership.findFirst({
    where: { userId: staticOwner.id, tenantId: clientATenant.id }
  });
  if (!existingMembership) {
    await prisma.membership.create({ data: { userId: staticOwner.id, tenantId: clientATenant.id, active: true, roles: { create: { roleId: ownerRole.id } } } });
  }

  // Ensure ownerA has Password123! for tests that assume it
  await prisma.passwordCredential.upsert({
    where: { userId: ownerA.id },
    update: { passwordHash: hashed },
    create: { userId: ownerA.id, passwordHash: hashed }
  });

  let clientAProjectId = '';
  let clientAProjectName = '';

  for (const clientTenant of [clientATenant, clientBTenant]) {
    const ownerUser = clientTenant.id === clientATenant.id ? ownerA : ownerB;
    const idx = clientTenant.id === clientATenant.id ? 1 : 2;

    await prisma.subscription.create({ data: { tenantId: clientTenant.id, planId: basicPlan.id, status: 'ACTIVE', currentPeriodStart: new Date(), currentPeriodEnd: new Date(new Date().setMonth(new Date().getMonth() + 1)) } });
    
    await prisma.invoice.create({ data: { tenantId: clientTenant.id, number: `INV-DEMO-${idx}-${runId}-001`, total: 5000.0, status: 'PAID', dueDate: new Date(new Date().setDate(new Date().getDate() - 10)) } });
    await prisma.invoice.create({ data: { tenantId: clientTenant.id, number: `INV-DEMO-${idx}-${runId}-002`, total: 5000.0, status: 'PENDING', dueDate: new Date(new Date().setDate(new Date().getDate() + 10)) } });
    await prisma.invoice.create({ data: { tenantId: clientTenant.id, number: `INV-DEMO-${idx}-${runId}-003`, total: 5000.0, status: 'OVERDUE', dueDate: new Date(new Date().setDate(new Date().getDate() - 30)) } });

    const activeProject = await prisma.project.create({ data: { tenantId: clientTenant.id, name: `Demo Active Project (Client ${idx})`, description: 'Currently ongoing project.', status: 'ACTIVE' } });
    if (clientTenant.id === clientATenant.id) {
      clientAProjectId = activeProject.id;
      clientAProjectName = activeProject.name;
    }
    await prisma.project.create({ data: { tenantId: clientTenant.id, name: `Demo Completed Project (Client ${idx})`, description: 'Finished project.', status: 'COMPLETED' } });


    await prisma.website.create({ data: { tenantId: clientTenant.id, domain: `demo-client-${idx}-${runId}.local`, status: 'PUBLISHED' } });

    const contentItem = await prisma.contentItem.create({ data: { tenantId: clientTenant.id, title: `Demo Content ${idx}`, status: 'REVIEW' } });
    await prisma.approvalRequest.create({ data: { tenantId: clientTenant.id, contentItemId: contentItem.id, status: 'PENDING' } });
    const completedApprovalReq = await prisma.approvalRequest.create({ data: { tenantId: clientTenant.id, contentItemId: contentItem.id, status: 'COMPLETED' } });
    await prisma.approvalDecision.create({ data: { requestId: completedApprovalReq.id, deciderId: ownerUser.id, decision: 'APPROVED', comments: 'Looks good.' } });

    const openTicket = await prisma.ticket.create({ data: { tenantId: clientTenant.id, subject: `Demo Open Ticket ${idx}`, status: 'OPEN', priority: 'HIGH' } });
    await prisma.ticketMessage.create({ data: { ticketId: openTicket.id, senderId: ownerUser.id, body: 'This is a demo open ticket message.' } });
    const closedTicket = await prisma.ticket.create({ data: { tenantId: clientTenant.id, subject: `Demo Closed Ticket ${idx}`, status: 'CLOSED', priority: 'NORMAL' } });
    await prisma.ticketMessage.create({ data: { ticketId: closedTicket.id, senderId: ownerUser.id, body: 'This is a demo closed ticket message.' } });
  }

  // Internal Admin Step-Up Fixture
  const securityPermission = await prisma.permission.findFirst({ where: { action: 'admin.security.manage' } });
  if (!securityPermission) {
    throw new Error('Permission admin.security.manage not found — run canonical seed first.');
  }

  // Create a dedicated step-up test admin user scoped to this run
  const stepUpAdminUser = await prisma.user.create({
    data: { email: `stepup_admin_${runId}@demo.zooma.local`, name: `Step-Up Admin ${runId}` }
  });

  const stepUpMembership = await prisma.membership.create({
    data: { userId: stepUpAdminUser.id, tenantId: zoomaTenant.id, active: true }
  });

  // Grant only admin.security.manage (sufficient for the step-up test endpoint)
  const stepUpAdminRole = await prisma.role.findFirst({ where: { name: 'SUPER_ADMIN' } });
  if (!stepUpAdminRole) throw new Error('SUPER_ADMIN role not found');

  await prisma.membershipRole.create({
    data: { membershipId: stepUpMembership.id, roleId: stepUpAdminRole.id }
  });

  // Create session with EXPIRED mfaAssuranceExpiresAt (1 hour ago)
  const { randomBytes, createHash } = await import('crypto');
  const stepUpSessionToken = randomBytes(32).toString('base64url');
  const stepUpSessionId = createHash('sha256').update(stepUpSessionToken).digest('hex');

  await prisma.session.create({
    data: {
      id: stepUpSessionId,
      userId: stepUpAdminUser.id,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24), // 24h in future
      mfaAssuranceExpiresAt: new Date(Date.now() - 1000 * 60 * 60), // 1h in PAST (expired)
    }
  });

  // Write fixture references to a file for Playwright
  const fixtures = {
    runId,
    clientATenantId: clientATenant.id,
    clientBTenantId: clientBTenant.id,
    ownerAId: ownerA.id,
    memberAId: memberA.id,
    ownerBId: ownerB.id,
    // Step-up test fixture
    internalAdminUserId: stepUpAdminUser.id,
    internalAdminMembershipId: stepUpMembership.id,
    internalAdminSessionId: stepUpSessionId,
    internalAdminSessionToken: stepUpSessionToken,
    internalAdminEmail: stepUpAdminUser.email,
    adminEmail: adminUser.email,
    adminPassword: 'Password123!',
    staticOwnerEmail: staticOwner.email,
    staticOwnerPassword: 'Password123!',
    clientAProjectId,
    clientAProjectName,
  };

  const fixturePath = path.join(process.cwd(), '.storage', 'e2e-fixtures.json');
  if (!fs.existsSync(path.dirname(fixturePath))) {
    fs.mkdirSync(path.dirname(fixturePath), { recursive: true });
  }
  fs.writeFileSync(fixturePath, JSON.stringify(fixtures, null, 2));

  console.log(`E2E Seed complete. Fixtures saved to ${fixturePath}`);
  // Ensure static member_a exists for tests
  const staticMember = await prisma.user.upsert({
    where: { email: `member_a@clienta.zooma.local` },
    create: { email: `member_a@clienta.zooma.local`, name: 'Member A Static', passwordCredential: { create: { passwordHash: hashed } } },
    update: { passwordCredential: { upsert: { create: { passwordHash: hashed }, update: { passwordHash: hashed } } } }
  });
  
  const existingMemberMembership = await prisma.membership.findFirst({
    where: { userId: staticMember.id, tenantId: clientATenant.id }
  });
  if (!existingMemberMembership) {
    await prisma.membership.create({ data: { userId: staticMember.id, tenantId: clientATenant.id, roles: { create: { roleId: memberRole.id } } } });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
}).finally(() => prisma.$disconnect());
