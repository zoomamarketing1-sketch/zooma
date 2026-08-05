import { UsageService } from "@/modules/billing/application/usage-service"
import { revalidatePath } from "next/cache"
import crypto from "crypto"

export async function consumeUsageAction(input: {
  tenantId: string
  limitKey: string
  quantity: number
  sourceType: string
  sourceId?: string
  actorId: string
}) {
  "use server"
  const idempotencyKey = `manual-${crypto.randomUUID()}`
  await UsageService.consumeUsage({
    tenantId: input.tenantId,
    limitKey: input.limitKey,
    quantity: input.quantity,
    sourceType: input.sourceType,
    sourceId: input.sourceId,
    idempotencyKey,
    actorId: input.actorId
  })
  revalidatePath(`/admin/package-usage`)
}

export async function adjustUsageAction(usageMetricId: string, quantityDelta: number, reason: string, actorId: string, periodId: string) {
  "use server"
  await UsageService.adjustUsage(usageMetricId, quantityDelta, reason, actorId)
  revalidatePath(`/admin/package-usage/${periodId}`)
}
