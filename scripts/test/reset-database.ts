import { PrismaClient } from '@prisma/client';
import { assertSafeTestDatabase } from './database-safety';

const prisma = new PrismaClient();

async function checkSafety() {
  if (process.env.ALLOW_TEST_DATABASE_RESET !== 'true') {
    throw new Error('Safety Check Failed: ALLOW_TEST_DATABASE_RESET is not "true"');
  }

  const suite = process.env.TEST_SUITE;
  if (!suite || (suite !== 'vitest' && suite !== 'playwright')) {
    throw new Error('Safety Check Failed: TEST_SUITE must be "vitest" or "playwright"');
  }

  const runId = process.env.TEST_RUN_ID;
  if (!runId) {
    throw new Error('Safety Check Failed: TEST_RUN_ID is required');
  }

  await assertSafeTestDatabase(prisma, suite, runId);
}

export async function resetVerifiedTestDatabase(prismaClient: PrismaClient, suite: string, runId: string) {
  // Assume assertSafeTestDatabase has already been called and lock acquired.
  // We don't re-acquire the lock here, just do the deletion.
  // BUT the CLI script will call it in main().

  // Leaf-first deletion
  await prismaClient.$transaction([
    prismaClient.activityEvent.deleteMany({}),
    prismaClient.auditEvent.deleteMany({}),
    
    prismaClient.outboxEvent.deleteMany({}),
    prismaClient.notification.deleteMany({}),
    prismaClient.workAssignmentMember.deleteMany({}),
    prismaClient.workAssignment.deleteMany({}),
    prismaClient.conversationHandoff.deleteMany({}),
    prismaClient.conversationAttachment.deleteMany({}),
    prismaClient.conversationStatusEvent.deleteMany({}),
    prismaClient.conversationReadState.deleteMany({}),
    prismaClient.conversationParticipant.deleteMany({}),
    prismaClient.conversationMessage.deleteMany({}),
    prismaClient.conversation.deleteMany({}),
    
    
    prismaClient.projectMember.deleteMany({}),
    prismaClient.project.deleteMany({}),
    prismaClient.quoteDecision.deleteMany({}),
    prismaClient.quoteAccessToken.deleteMany({}),
    prismaClient.quoteLineItem.deleteMany({}),
    prismaClient.quoteVersion.deleteMany({}),
    prismaClient.quote.deleteMany({}),
    prismaClient.leadActivity.deleteMany({}),
    prismaClient.dealConversion.deleteMany({}),
    prismaClient.salesTask.deleteMany({}),
    prismaClient.commissionAdjustment.deleteMany({}),
    prismaClient.commissionAccrual.deleteMany({}),
    prismaClient.commissionPayout.deleteMany({}),
    prismaClient.salesTarget.deleteMany({}),
    prismaClient.commissionRule.deleteMany({}),
    prismaClient.commissionPlan.deleteMany({}),
    prismaClient.followUp.deleteMany({}),
    prismaClient.leadAssignment.deleteMany({}),
    prismaClient.lead.deleteMany({}),
    prismaClient.opportunity.deleteMany({}),
    prismaClient.contact.deleteMany({}),
    prismaClient.clientProfile.deleteMany({}),
    prismaClient.invoiceLineItem.deleteMany({}),
    prismaClient.invoicePayment.deleteMany({}),
    prismaClient.invoiceAdjustment.deleteMany({}),
    prismaClient.invoiceStatusHistory.deleteMany({}),
    prismaClient.invoiceSequence.deleteMany({}),
    prismaClient.packagePrice.deleteMany({}),
    prismaClient.subscriptionTerm.deleteMany({}),
    prismaClient.subscriptionChange.deleteMany({}),
    prismaClient.subscriptionPause.deleteMany({}),
    prismaClient.subscriptionCancellation.deleteMany({}),
    prismaClient.subscriptionRenewal.deleteMany({}),
    prismaClient.usagePeriod.deleteMany({}),
    prismaClient.usageMetric.deleteMany({}),
    prismaClient.usageEvent.deleteMany({}),
    prismaClient.usageAdjustment.deleteMany({}),
    prismaClient.invoice.deleteMany({}),
    prismaClient.subscription.deleteMany({}),
    prismaClient.plan.deleteMany({}),
    prismaClient.ticketMessage.deleteMany({}),
    prismaClient.ticketAssignment.deleteMany({}),
    prismaClient.ticket.deleteMany({}),
    prismaClient.serviceRequest.deleteMany({}),
    prismaClient.websiteDeployment.deleteMany({}),
    prismaClient.website.deleteMany({}),
    prismaClient.approvalDecision.deleteMany({}),
    prismaClient.approvalRequest.deleteMany({}),
    prismaClient.contentRevision.deleteMany({}),
    prismaClient.contentItem.deleteMany({}),
    
    prismaClient.membershipRole.deleteMany({}),
    prismaClient.membership.deleteMany({}),
    prismaClient.tenantSetting.deleteMany({}),
    prismaClient.fileAsset.deleteMany({}),
    prismaClient.tenant.deleteMany({}),
    prismaClient.session.deleteMany({}),
    prismaClient.magicLinkToken.deleteMany({}),
    prismaClient.mfaCredential.deleteMany({}),
    prismaClient.recoveryCode.deleteMany({}),
    prismaClient.rolePermission.deleteMany({}),
    prismaClient.permission.deleteMany({}),
    prismaClient.role.deleteMany({}),
    prismaClient.user.deleteMany({}),
    prismaClient.systemSetting.deleteMany({}),
    prismaClient.securityEvent.deleteMany({}),
    prismaClient.securityBlock.deleteMany({})
  ]);
}

async function main() {
  try {
    await checkSafety();
    console.log('Starting destructive test database reset...');
    const suite = process.env.TEST_SUITE!;
    const runId = process.env.TEST_RUN_ID!;
    
    await resetVerifiedTestDatabase(prisma, suite, runId);
    console.log('Database reset completed successfully.');
  } catch (error) {
    console.error(error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Only run main if this script is executed directly
if (require.main === module) {
  main();
}
