import { prisma } from '@/lib/db/prisma';
import { Prisma } from '@prisma/client';

export interface ConsumeUsageInput {
  tenantId: string;
  limitKey: string;
  quantity: number;
  sourceType: string;
  sourceId?: string;
  idempotencyKey: string;
  actorId?: string;
}

export class UsageService {
  static async resolveActiveSubscription(tenantId: string) {
    const sub = await prisma.subscription.findFirst({
      where: { tenantId, status: 'ACTIVE' },
      include: { packageVersion: { include: { entitlements: true } } },
    });
    if (!sub) throw new Error('No active subscription found');
    return sub;
  }

  static async getOrCreateCurrentUsagePeriod(tenantId: string, subscriptionId: string) {
    const now = new Date();
    
    // Find open period that overlaps with now
    let period = await prisma.usagePeriod.findFirst({
      where: {
        subscriptionId,
        periodStart: { lte: now },
        periodEnd: { gte: now },
        status: 'OPEN',
      },
    });

    if (!period) {
      // Find sub to get term bounds
      const sub = await prisma.subscription.findUnique({ where: { id: subscriptionId } });
      if (!sub) throw new Error('Subscription not found');

      // Create new period matching sub billing bounds or current month
      const start = sub.currentPeriodStart;
      const end = sub.currentPeriodEnd;

      period = await prisma.usagePeriod.create({
        data: {
          tenantId,
          subscriptionId,
          periodStart: start,
          periodEnd: end,
          status: 'OPEN',
        },
      });
    }

    return period;
  }

  static async consumeUsage(input: ConsumeUsageInput) {
    const { tenantId, limitKey, quantity, sourceType, sourceId, idempotencyKey, actorId } = input;

    return await prisma.$transaction(async (tx) => {
      // 1. Idempotency Check
      const existingEvent = await tx.usageEvent.findUnique({
        where: { idempotencyKey },
      });
      if (existingEvent) {
        return { success: true, alreadyProcessed: true };
      }

      // 2. Resolve Active Sub & Period
      const sub = await tx.subscription.findFirst({
        where: { tenantId, status: 'ACTIVE' },
        include: { packageVersion: { include: { entitlements: true } } },
      });
      if (!sub) throw new Error('USAGE_ERROR: No active subscription');

      const period = await this.getOrCreateCurrentUsagePeriod(tenantId, sub.id);
      if (period.status === 'FINALIZED') throw new Error('USAGE_ERROR: Cannot mutate finalized period');

      // 3. Resolve Limit Configuration
      const entitlement = sub.packageVersion?.entitlements.find(e => e.featureKey === limitKey);
      if (!entitlement) throw new Error(`USAGE_ERROR: Feature limit ${limitKey} not configured`);

      // Deserialize JSON limit config
      let limitConfig: Record<string, any> = {};
      try {
        limitConfig = JSON.parse(entitlement.value);
      } catch (_e) {
        throw new Error('USAGE_ERROR: Failed to parse feature limit specifications');
      }

      const includedQuantity = limitConfig.includedQuantity ?? 0;
      const overagePolicy = limitConfig.overagePolicy ?? 'BLOCK';
      const isUnlimited = limitConfig.limitType === 'UNLIMITED';

      // 4. Get/Create UsageMetric
      let metric = await tx.usageMetric.findUnique({
        where: { usagePeriodId_limitKey: { usagePeriodId: period.id, limitKey } },
      });

      if (!metric) {
        metric = await tx.usageMetric.create({
          data: {
            usagePeriodId: period.id,
            limitKey,
            includedQuantity: new Prisma.Decimal(includedQuantity),
            usedQuantity: new Prisma.Decimal(0),
            remainingQuantity: new Prisma.Decimal(includedQuantity),
            overageQuantity: new Prisma.Decimal(0),
            unit: limitConfig.unit || 'UNIT',
          },
        });
      }

      const currentUsed = metric.usedQuantity.toNumber();
      const nextUsed = currentUsed + quantity;

      // 5. Enforce Policy
      let overageQuantity = 0;
      if (!isUnlimited && nextUsed > includedQuantity) {
        if (overagePolicy === 'BLOCK') {
          throw new Error(`USAGE_EXCEEDED: Block policy enforced for limit ${limitKey}`);
        } else if (overagePolicy === 'ALLOW_WITH_WARNING') {
          // Dispatch Warning Outbox event
          await tx.outboxEvent.create({
            data: {
              eventType: 'USAGE_LIMIT_WARNING',
              aggregateId: sub.id,
              payload: { tenantId, limitKey, used: nextUsed, limit: includedQuantity },
            },
          });
        } else if (overagePolicy === 'ALLOW_AND_BILL') {
          overageQuantity = nextUsed - includedQuantity;
          // Record overage
          await tx.outboxEvent.create({
            data: {
              eventType: 'USAGE_OVERAGE_RECORDED',
              aggregateId: sub.id,
              payload: { tenantId, limitKey, overageQuantity, overagePriceMinor: limitConfig.overagePriceMinor },
            },
          });
        }
      }

      const remainingQuantity = Math.max(0, includedQuantity - nextUsed);

      // 6. Update Metric
      const updatedMetric = await tx.usageMetric.update({
        where: { id: metric.id },
        data: {
          usedQuantity: new Prisma.Decimal(nextUsed),
          remainingQuantity: new Prisma.Decimal(remainingQuantity),
          overageQuantity: new Prisma.Decimal(overageQuantity),
          lastCalculatedAt: new Date(),
        },
      });

      // 7. Log Usage Event
      await tx.usageEvent.create({
        data: {
          tenantId,
          subscriptionId: sub.id,
          usagePeriodId: period.id,
          limitKey,
          quantity: new Prisma.Decimal(quantity),
          sourceType,
          sourceId,
          idempotencyKey,
          createdByUserId: actorId,
        },
      });

      return {
        success: true,
        used: updatedMetric.usedQuantity.toNumber(),
        remaining: updatedMetric.remainingQuantity.toNumber(),
        overage: updatedMetric.overageQuantity.toNumber(),
      };
    });
  }

  static async adjustUsage(usageMetricId: string, quantityDelta: number, reason: string, actorId: string) {
    return await prisma.$transaction(async (tx) => {
      const metric = await tx.usageMetric.findUnique({
        where: { id: usageMetricId },
        include: { usagePeriod: true },
      });
      if (!metric) throw new Error('Usage metric not found');
      if (metric.usagePeriod.status === 'FINALIZED') throw new Error('Cannot adjust finalized period');

      const nextUsed = Math.max(0, metric.usedQuantity.toNumber() + quantityDelta);
      const included = metric.includedQuantity.toNumber();
      const remaining = Math.max(0, included - nextUsed);
      const overage = nextUsed > included ? nextUsed - included : 0;

      const updated = await tx.usageMetric.update({
        where: { id: usageMetricId },
        data: {
          usedQuantity: new Prisma.Decimal(nextUsed),
          remainingQuantity: new Prisma.Decimal(remaining),
          overageQuantity: new Prisma.Decimal(overage),
        },
      });

      await tx.usageAdjustment.create({
        data: {
          usageMetricId,
          quantityDelta: new Prisma.Decimal(quantityDelta),
          reason,
          adjustedByUserId: actorId,
        },
      });

      await tx.auditEvent.create({
        data: {
          eventType: 'USAGE_ADJUSTED',
          actorUserId: actorId,
          resourceType: 'USAGE_METRIC',
          resourceId: usageMetricId,
          tenantId: metric.usagePeriod.tenantId,
          metadata: { quantityDelta, reason },
        },
      });

      return updated;
    });
  }
}
