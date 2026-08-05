import { SubscriptionService } from "@/modules/billing/application/subscription-service"
import { revalidatePath } from "next/cache"

export async function activateSubscriptionAction(subscriptionId: string, actorId: string) {
  "use server"
  await SubscriptionService.activateSubscription(subscriptionId, actorId)
  revalidatePath(`/admin/subscriptions/${subscriptionId}`)
}

export async function renewSubscriptionAction(subscriptionId: string, actorId: string) {
  "use server"
  await SubscriptionService.renewSubscription(subscriptionId, actorId)
  revalidatePath(`/admin/subscriptions/${subscriptionId}`)
}

export async function pauseSubscriptionAction(subscriptionId: string, reason: string, actorId: string) {
  "use server"
  await SubscriptionService.pauseSubscription(subscriptionId, reason, actorId)
  revalidatePath(`/admin/subscriptions/${subscriptionId}`)
}

export async function resumeSubscriptionAction(subscriptionId: string, actorId: string) {
  "use server"
  await SubscriptionService.resumeSubscription(subscriptionId, actorId)
  revalidatePath(`/admin/subscriptions/${subscriptionId}`)
}

export async function cancelAtPeriodEndAction(subscriptionId: string, reason: string, actorId: string) {
  "use server"
  await SubscriptionService.cancelAtPeriodEnd(subscriptionId, reason, actorId)
  revalidatePath(`/admin/subscriptions/${subscriptionId}`)
}

export async function cancelImmediatelyAction(subscriptionId: string, reason: string, actorId: string) {
  "use server"
  await SubscriptionService.cancelImmediately(subscriptionId, reason, actorId)
  revalidatePath(`/admin/subscriptions/${subscriptionId}`)
}
