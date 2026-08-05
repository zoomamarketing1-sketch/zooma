import { prisma } from '@/lib/db/prisma';

export class SubscriptionService {
  // Enforces state transitions
  private static validateTransition(oldStatus: string, newStatus: string) {
    const allowed: Record<string, string[]> = {
      DRAFT: ['TRIALING', 'ACTIVE', 'CANCELLED'],
      TRIALING: ['ACTIVE', 'CANCELLED'],
      ACTIVE: ['PAST_DUE', 'PAUSED', 'CANCEL_PENDING', 'CANCELLED', 'EXPIRED'],
      PAST_DUE: ['ACTIVE', 'CANCELLED'],
      PAUSED: ['ACTIVE', 'CANCELLED'],
      CANCEL_PENDING: ['CANCELLED'],
    };

    if (oldStatus === newStatus) return; // Idempotency
    const paths = allowed[oldStatus] || [];
    if (!paths.includes(newStatus)) {
      throw new Error(`SUBSCRIPTION_ERROR: Invalid transition from ${oldStatus} to ${newStatus}`);
    }
  }

  static async createDraftSubscription(
    tenantId: string,
    clientId: string,
    packageVersionId: string,
    billingInterval: 'MONTHLY' | 'QUARTERLY' | 'ANNUAL' | 'CUSTOM',
    currency: 'SAR' | 'JOD'
  ) {
    const version = await prisma.servicePackageVersion.findUnique({
      where: { id: packageVersionId },
    });
    if (!version) throw new Error('Package version not found');
    if (version.status !== 'PUBLISHED') throw new Error('Cannot subscribe to draft version');

    const now = new Date();
    const end = new Date();
    if (billingInterval === 'MONTHLY') end.setMonth(now.getMonth() + 1);
    else if (billingInterval === 'QUARTERLY') end.setMonth(now.getMonth() + 3);
    else if (billingInterval === 'ANNUAL') end.setFullYear(now.getFullYear() + 1);

    return await prisma.subscription.create({
      data: {
        tenantId,
        clientId,
        packageVersionId,
        status: 'DRAFT',
        billingInterval,
        currency,
        currentPeriodStart: now,
        currentPeriodEnd: end,
      },
    });
  }

  static async activateSubscription(subscriptionId: string, actorId: string) {
    return await prisma.$transaction(async (tx) => {
      const sub = await tx.subscription.findUnique({ where: { id: subscriptionId } });
      if (!sub) throw new Error('Subscription not found');

      this.validateTransition(sub.status, 'ACTIVE');

      const updated = await tx.subscription.update({
        where: { id: subscriptionId },
        data: { status: 'ACTIVE', startedAt: new Date() },
      });

      // Term log
      await tx.subscriptionTerm.create({
        data: {
          subscriptionId,
          startDate: sub.currentPeriodStart,
          endDate: sub.currentPeriodEnd,
        },
      });

      // Change log
      await tx.subscriptionChange.create({
        data: {
          subscriptionId,
          newPackageVersionId: sub.packageVersionId!,
          changeType: 'ACTIVATION',
          effectiveAt: new Date(),
          prorationPolicy: 'NONE',
          requestedByUserId: actorId,
        },
      });

      // Audit & Outbox
      await tx.auditEvent.create({
        data: {
          eventType: 'SUBSCRIPTION_ACTIVATED',
          actorUserId: actorId,
          resourceType: 'SUBSCRIPTION',
          resourceId: subscriptionId,
          tenantId: sub.tenantId,
        },
      });

      await tx.outboxEvent.create({
        data: {
          eventType: 'SUBSCRIPTION_ACTIVATED',
          aggregateId: subscriptionId,
          payload: { subscriptionId, tenantId: sub.tenantId },
        },
      });

      return updated;
    });
  }

  static async renewSubscription(subscriptionId: string, actorId: string) {
    return await prisma.$transaction(async (tx) => {
      const sub = await tx.subscription.findUnique({ where: { id: subscriptionId } });
      if (!sub) throw new Error('Subscription not found');
      if (sub.status !== 'ACTIVE' && sub.status !== 'PAST_DUE') {
        throw new Error('Only active or past-due subscriptions can be renewed');
      }

      const now = new Date();
      const newStart = sub.currentPeriodEnd > now ? sub.currentPeriodEnd : now;
      const newEnd = new Date(newStart);
      if (sub.billingInterval === 'MONTHLY') newEnd.setMonth(newStart.getMonth() + 1);
      else if (sub.billingInterval === 'QUARTERLY') newEnd.setMonth(newStart.getMonth() + 3);
      else if (sub.billingInterval === 'ANNUAL') newEnd.setFullYear(newStart.getFullYear() + 1);

      const updated = await tx.subscription.update({
        where: { id: subscriptionId },
        data: {
          status: 'ACTIVE',
          currentPeriodStart: newStart,
          currentPeriodEnd: newEnd,
          renewalAt: newEnd,
        },
      });

      await tx.subscriptionTerm.create({
        data: {
          subscriptionId,
          startDate: newStart,
          endDate: newEnd,
        },
      });

      await tx.subscriptionRenewal.create({
        data: {
          subscriptionId,
          renewedAt: new Date(),
          nextPeriodEnd: newEnd,
        },
      });

      await tx.subscriptionChange.create({
        data: {
          subscriptionId,
          newPackageVersionId: sub.packageVersionId!,
          changeType: 'RENEWAL',
          effectiveAt: new Date(),
          prorationPolicy: 'NONE',
          requestedByUserId: actorId,
        },
      });

      await tx.auditEvent.create({
        data: {
          eventType: 'SUBSCRIPTION_RENEWED',
          actorUserId: actorId,
          resourceType: 'SUBSCRIPTION',
          resourceId: subscriptionId,
          tenantId: sub.tenantId,
        },
      });

      await tx.outboxEvent.create({
        data: {
          eventType: 'SUBSCRIPTION_RENEWED',
          aggregateId: subscriptionId,
          payload: { subscriptionId, tenantId: sub.tenantId },
        },
      });

      return updated;
    });
  }

  static async scheduleUpgrade(
    subscriptionId: string,
    newVersionId: string,
    effectiveAt: Date,
    reason: string,
    actorId: string
  ) {
    return await prisma.$transaction(async (tx) => {
      const sub = await tx.subscription.findUnique({ where: { id: subscriptionId } });
      if (!sub) throw new Error('Subscription not found');
      if (sub.status !== 'ACTIVE') throw new Error('Only active subscriptions can be modified');

      const updated = await tx.subscription.update({
        where: { id: subscriptionId },
        data: {
          packageVersionId: newVersionId,
        },
      });

      await tx.subscriptionChange.create({
        data: {
          subscriptionId,
          previousPackageVersionId: sub.packageVersionId,
          newPackageVersionId: newVersionId,
          changeType: 'UPGRADE',
          effectiveAt,
          prorationPolicy: 'PRORATED',
          reason,
          requestedByUserId: actorId,
        },
      });

      await tx.auditEvent.create({
        data: {
          eventType: 'SUBSCRIPTION_UPGRADE_SCHEDULED',
          actorUserId: actorId,
          resourceType: 'SUBSCRIPTION',
          resourceId: subscriptionId,
          tenantId: sub.tenantId,
          metadata: { newVersionId, effectiveAt },
        },
      });

      await tx.outboxEvent.create({
        data: {
          eventType: 'SUBSCRIPTION_UPGRADE_SCHEDULED',
          aggregateId: subscriptionId,
          payload: { subscriptionId, newVersionId, effectiveAt },
        },
      });

      return updated;
    });
  }

  static async pauseSubscription(subscriptionId: string, reason: string, actorId: string) {
    return await prisma.$transaction(async (tx) => {
      const sub = await tx.subscription.findUnique({ where: { id: subscriptionId } });
      if (!sub) throw new Error('Subscription not found');

      this.validateTransition(sub.status, 'PAUSED');

      const updated = await tx.subscription.update({
        where: { id: subscriptionId },
        data: { status: 'PAUSED', pausedAt: new Date() },
      });

      await tx.subscriptionPause.create({
        data: {
          subscriptionId,
          pausedAt: new Date(),
          reason,
        },
      });

      await tx.subscriptionChange.create({
        data: {
          subscriptionId,
          newPackageVersionId: sub.packageVersionId!,
          changeType: 'PAUSE',
          effectiveAt: new Date(),
          prorationPolicy: 'NONE',
          reason,
          requestedByUserId: actorId,
        },
      });

      await tx.auditEvent.create({
        data: {
          eventType: 'SUBSCRIPTION_PAUSED',
          actorUserId: actorId,
          resourceType: 'SUBSCRIPTION',
          resourceId: subscriptionId,
          tenantId: sub.tenantId,
        },
      });

      await tx.outboxEvent.create({
        data: {
          eventType: 'SUBSCRIPTION_PAUSED',
          aggregateId: subscriptionId,
          payload: { subscriptionId },
        },
      });

      return updated;
    });
  }

  static async resumeSubscription(subscriptionId: string, actorId: string) {
    return await prisma.$transaction(async (tx) => {
      const sub = await tx.subscription.findUnique({ where: { id: subscriptionId } });
      if (!sub) throw new Error('Subscription not found');

      this.validateTransition(sub.status, 'ACTIVE');

      const updated = await tx.subscription.update({
        where: { id: subscriptionId },
        data: { status: 'ACTIVE', pausedAt: null },
      });

      const activePause = await tx.subscriptionPause.findFirst({
        where: { subscriptionId, resumedAt: null },
        orderBy: { pausedAt: 'desc' },
      });

      if (activePause) {
        await tx.subscriptionPause.update({
          where: { id: activePause.id },
          data: { resumedAt: new Date() },
        });
      }

      await tx.subscriptionChange.create({
        data: {
          subscriptionId,
          newPackageVersionId: sub.packageVersionId!,
          changeType: 'RESUME',
          effectiveAt: new Date(),
          prorationPolicy: 'NONE',
          requestedByUserId: actorId,
        },
      });

      await tx.auditEvent.create({
        data: {
          eventType: 'SUBSCRIPTION_RESUMED',
          actorUserId: actorId,
          resourceType: 'SUBSCRIPTION',
          resourceId: subscriptionId,
          tenantId: sub.tenantId,
        },
      });

      await tx.outboxEvent.create({
        data: {
          eventType: 'SUBSCRIPTION_RESUMED',
          aggregateId: subscriptionId,
          payload: { subscriptionId },
        },
      });

      return updated;
    });
  }

  static async cancelAtPeriodEnd(subscriptionId: string, reason: string, actorId: string) {
    return await prisma.$transaction(async (tx) => {
      const sub = await tx.subscription.findUnique({ where: { id: subscriptionId } });
      if (!sub) throw new Error('Subscription not found');

      this.validateTransition(sub.status, 'CANCEL_PENDING');

      const updated = await tx.subscription.update({
        where: { id: subscriptionId },
        data: { status: 'CANCEL_PENDING', cancelAtPeriodEnd: true },
      });

      await tx.subscriptionCancellation.create({
        data: {
          subscriptionId,
          cancelledAt: new Date(),
          reason,
          effectiveAt: sub.currentPeriodEnd,
        },
      });

      await tx.subscriptionChange.create({
        data: {
          subscriptionId,
          newPackageVersionId: sub.packageVersionId!,
          changeType: 'CANCELLATION',
          effectiveAt: sub.currentPeriodEnd,
          prorationPolicy: 'NONE',
          reason,
          requestedByUserId: actorId,
        },
      });

      await tx.auditEvent.create({
        data: {
          eventType: 'SUBSCRIPTION_CANCELLATION_SCHEDULED',
          actorUserId: actorId,
          resourceType: 'SUBSCRIPTION',
          resourceId: subscriptionId,
          tenantId: sub.tenantId,
        },
      });

      return updated;
    });
  }

  static async cancelImmediately(subscriptionId: string, reason: string, actorId: string) {
    return await prisma.$transaction(async (tx) => {
      const sub = await tx.subscription.findUnique({ where: { id: subscriptionId } });
      if (!sub) throw new Error('Subscription not found');

      this.validateTransition(sub.status, 'CANCELLED');

      const updated = await tx.subscription.update({
        where: { id: subscriptionId },
        data: { status: 'CANCELLED', cancelledAt: new Date(), endedAt: new Date() },
      });

      await tx.subscriptionCancellation.create({
        data: {
          subscriptionId,
          cancelledAt: new Date(),
          reason,
          effectiveAt: new Date(),
        },
      });

      await tx.subscriptionChange.create({
        data: {
          subscriptionId,
          newPackageVersionId: sub.packageVersionId!,
          changeType: 'CANCELLATION',
          effectiveAt: new Date(),
          prorationPolicy: 'NONE',
          reason,
          requestedByUserId: actorId,
        },
      });

      await tx.auditEvent.create({
        data: {
          eventType: 'SUBSCRIPTION_CANCELLED',
          actorUserId: actorId,
          resourceType: 'SUBSCRIPTION',
          resourceId: subscriptionId,
          tenantId: sub.tenantId,
        },
      });

      await tx.outboxEvent.create({
        data: {
          eventType: 'SUBSCRIPTION_CANCELLED',
          aggregateId: subscriptionId,
          payload: { subscriptionId },
        },
      });

      return updated;
    });
  }
}
