import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting canonical seed...');

  // 1. Upsert Permissions
  const permissionNames = [
    'admin.dashboard.read',
    'admin.clients.read', 'admin.clients.create', 'admin.clients.update', 'admin.clients.suspend', 'admin.clients.restore',
    'admin.projects.read', 'admin.projects.create', 'admin.projects.update', 'admin.projects.assign',
    'admin.websites.read', 'admin.websites.update', 'admin.websites.deploy',
    'admin.content.read', 'admin.content.update', 'admin.content.assign',
    'admin.approvals.read', 'admin.approvals.manage',
    'admin.support.read', 'admin.support.reply', 'admin.support.assign', 'admin.support.change_status',
    'admin.crm.read', 'admin.crm.manage', 'admin.crm.assign',
    'admin.subscriptions.read', 'admin.subscriptions.manage',
    'admin.invoices.read', 'admin.invoices.create', 'admin.invoices.correct',
    'admin.team.read', 'admin.team.manage',
    'admin.sales_agents.read', 'admin.sales_agents.manage',
    'admin.reports.read', 'admin.reports.export',
    'admin.audit.read', 'admin.audit.export',
    'admin.settings.read', 'admin.settings.manage',
    'admin.security.read', 'admin.security.manage', 'admin.security.appeals.manage', 'admin.roles.manage', 'admin.permissions.manage', 'admin.tenants.purge',
    'conversation.read.assigned', 'conversation.reply.client',
    'client.intelligence.read', 'client.intelligence.refresh', 'client.intelligence.export',
    'export.request.client', 'export.request.admin', 'export.read.own', 'export.read.all', 'export.cancel', 'export.process',
    'package.read', 'package.create', 'package.version.publish', 'package.archive', 'package.assign', 'package.override', 'package.usage.read', 'package.usage.adjust',
    'portfolio.read', 'portfolio.create', 'portfolio.update', 'portfolio.publish', 'portfolio.delete',
    // Phase 6 CRM & Sales
    'sales.workspace.read', 'sales.leads.read', 'sales.opportunities.read', 'sales.quotes.read', 'sales.commissions.read',
    'admin.quotes.read', 'admin.quotes.manage', 'admin.commissions.read', 'admin.commissions.manage',
    // Phase 7B - Staff
    'staff.workspace.read', 'staff.tasks.read_assigned', 'staff.tasks.update_assigned', 'staff.projects.read_assigned', 'staff.files.read_assigned', 'staff.conversations.read_assigned', 'staff.conversations.reply_assigned', 'staff.deadlines.read',
    // Phase 7B - Design
    'design.workspace.read', 'design.projects.read_assigned', 'design.briefs.read_assigned', 'design.briefs.update_assigned', 'design.deliverables.create', 'design.deliverables.update_own', 'design.deliverables.submit_internal', 'design.revisions.read_assigned', 'design.revisions.resolve_assigned', 'design.files.upload', 'design.files.read_assigned', 'design.feedback.read_assigned',
    // Phase 7B - Internal Review
    'design.review.read', 'design.review.approve_internal', 'design.review.request_changes', 'design.deliverables.publish_to_client',
    // Phase 7B - Project Managers
    'delivery.assign', 'delivery.reassign', 'delivery.deadlines.manage', 'delivery.tasks.manage', 'delivery.briefs.manage', 'delivery.revisions.manage', 'delivery.capacity.read',
    // Phase 7B - Clients
    'client.deliverables.read', 'client.deliverables.download', 'client.feedback.create', 'client.revisions.request', 'client.approvals.respond',
    // Legacy mapping (keep just in case)
    'tasks.read_assigned', 'tasks.update_assigned', 'projects.read_assigned', 'files.read_assigned'
  ];

  for (const name of permissionNames) {
    const perm = await prisma.permission.findFirst({ where: { action: name } });
    if (!perm) {
      await prisma.permission.create({ data: { action: name } });
    }
  }

  const allPerms = await prisma.permission.findMany();
  
  // Helper to get permission IDs
  const getPermIds = (actions: string[]) => 
    allPerms.filter(p => actions.includes(p.action)).map(p => ({ permissionId: p.id }));

  // 2. Upsert Canonical Roles
  const roles = [
    { name: 'CLIENT_OWNER', description: 'Client Owner', perms: [
      'client.deliverables.read', 'client.deliverables.download', 'client.feedback.create', 'client.revisions.request', 'client.approvals.respond'
    ] },
    { name: 'CLIENT_MEMBER', description: 'Client Member', perms: [
      'client.deliverables.read', 'client.deliverables.download', 'client.feedback.create', 'client.revisions.request', 'client.approvals.respond'
    ] },
    { 
      name: 'SUPER_ADMIN', 
      description: 'Super Admin',
      perms: allPerms.map(p => p.action)
    },
    { 
      name: 'OPERATIONS_MANAGER', 
      description: 'Operations Manager',
      perms: [
        'admin.dashboard.read',
        'admin.clients.read', 'admin.clients.create', 'admin.clients.update', 'admin.clients.suspend', 'admin.clients.restore',
        'admin.projects.read', 'admin.projects.create', 'admin.projects.update', 'admin.projects.assign',
        'admin.websites.read', 'admin.websites.update', 'admin.websites.deploy',
        'admin.content.read', 'admin.content.update', 'admin.content.assign',
        'admin.approvals.read', 'admin.approvals.manage',
        'admin.support.read', 'admin.support.reply', 'admin.support.assign', 'admin.support.change_status',
        'admin.reports.read', 'admin.reports.export',
        // Phase 7B PM & Reviewer permissions
        'delivery.assign', 'delivery.reassign', 'delivery.deadlines.manage', 'delivery.tasks.manage', 'delivery.briefs.manage', 'delivery.revisions.manage', 'delivery.capacity.read',
        'design.review.read', 'design.review.approve_internal', 'design.review.request_changes', 'design.deliverables.publish_to_client'
      ]
    },
    { 
      name: 'SALES_MANAGER', 
      description: 'Sales Manager',
      perms: [
        'admin.dashboard.read',
        'admin.clients.read',
        'admin.crm.read', 'admin.crm.manage', 'admin.crm.assign',
        'admin.sales_agents.read', 'admin.sales_agents.manage',
        'admin.quotes.read', 'admin.quotes.manage',
        'admin.commissions.read', 'admin.commissions.manage',
        'admin.reports.read', 'admin.reports.export'
      ]
    },
    {
      name: 'SALES_AGENT',
      description: 'Sales Agent',
      perms: [
        'sales.workspace.read',
        'sales.leads.read',
        'sales.opportunities.read',
        'sales.quotes.read',
        'sales.commissions.read'
      ]
    },
    { 
      name: 'DEVELOPER_SUPPORT', 
      description: 'Support Agent',
      perms: [
        'admin.dashboard.read',
        'admin.clients.read',
        'admin.websites.read',
        'admin.support.read', 'admin.support.reply', 'admin.support.change_status'
      ]
    },
    {
      name: 'DESIGNER',
      description: 'Designer',
      perms: [
        'design.workspace.read', 'design.projects.read_assigned', 'design.briefs.read_assigned', 'design.briefs.update_assigned', 'design.deliverables.create', 'design.deliverables.update_own', 'design.deliverables.submit_internal', 'design.revisions.read_assigned', 'design.revisions.resolve_assigned', 'design.files.upload', 'design.files.read_assigned', 'design.feedback.read_assigned', 'conversation.read.assigned', 'staff.workspace.read'
      ]
    },
    {
      name: 'EMPLOYEE',
      description: 'Employee',
      perms: [
        'staff.workspace.read', 'staff.tasks.read_assigned', 'staff.tasks.update_assigned', 'staff.projects.read_assigned', 'staff.files.read_assigned', 'staff.conversations.read_assigned', 'staff.conversations.reply_assigned', 'staff.deadlines.read', 'conversation.read.assigned', 'tasks.read_assigned', 'tasks.update_assigned', 'projects.read_assigned', 'files.read_assigned'
      ]
    }
  ];

  for (const r of roles) {
    let role = await prisma.role.findFirst({ where: { name: r.name } });
    if (!role) {
      role = await prisma.role.create({ data: { name: r.name, description: r.description } });
    }
    
    if (r.perms.length > 0) {
      // Upsert permissions for this role without removing existing ones (non-destructive)
      const existingMappings = await prisma.rolePermission.findMany({ where: { roleId: role.id }, include: { permission: true } });
      const existingActionNames = existingMappings.map(m => m.permission.action);
      
      const toAdd = r.perms.filter(action => !existingActionNames.includes(action));
      
      if (toAdd.length > 0) {
        await prisma.rolePermission.createMany({
          data: getPermIds(toAdd).map(p => ({ roleId: role!.id, permissionId: p.permissionId }))
        });
      }
    }
  }

  // 3. Upsert Internal Tenant (if missing)
  const internalSlug = 'zooma-internal-demo';
  let zoomaTenant = await prisma.tenant.findFirst({ where: { kind: 'INTERNAL' } });
  if (!zoomaTenant) {
    zoomaTenant = await prisma.tenant.create({
      data: { name: 'ZOOMA Internal', slug: internalSlug, kind: 'INTERNAL' }
    });
  }

  console.log('\n========================================');
  console.log('ZOOMA Internal Tenant ID:', zoomaTenant.id);
  console.log('Set ZOOMA_INTERNAL_TENANT_ID=' + zoomaTenant.id + ' in your .env');
  console.log('========================================\n');

  // 4. Upsert Active Legal Documents
  const termsDoc = await prisma.legalDocument.findFirst({
    where: { documentType: 'TERMS_OF_SERVICE', version: '1.0.0' }
  });
  if (!termsDoc) {
    await prisma.legalDocument.create({
      data: {
        documentType: 'TERMS_OF_SERVICE',
        version: '1.0.0',
        contentHtml: '<p>Terms of Service content</p>',
        active: true
      }
    });
  }

  const privacyDoc = await prisma.legalDocument.findFirst({
    where: { documentType: 'PRIVACY_POLICY', version: '1.0.0' }
  });
  if (!privacyDoc) {
    await prisma.legalDocument.create({
      data: {
        documentType: 'PRIVACY_POLICY',
        version: '1.0.0',
        contentHtml: '<p>Privacy Policy content</p>',
        active: true
      }
    });
  }

  console.log('Canonical seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
