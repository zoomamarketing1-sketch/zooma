import { InvoiceService } from "@/modules/billing/application/invoice-service"
import { revalidatePath } from "next/cache"
import crypto from "crypto"

export async function finalizeInvoiceAction(invoiceId: string, actorId: string) {
  "use server"
  await InvoiceService.finalizeInvoice(invoiceId, actorId)
  revalidatePath(`/admin/invoices/${invoiceId}`)
  revalidatePath("/admin/invoices")
}

export async function sendInvoiceAction(invoiceId: string, actorId: string) {
  "use server"
  await InvoiceService.sendInvoice(invoiceId, actorId)
  revalidatePath(`/admin/invoices/${invoiceId}`)
}

export async function recordPaymentAction(
  invoiceId: string,
  input: {
    amountMinor: number
    currency: string
    method: 'CASH' | 'CLICK' | 'BANK_TRANSFER' | 'MANUAL'
    reference: string
    paidAt: Date
    actorId: string
  }
) {
  "use server"
  const idempotencyKey = `pay-${crypto.randomUUID()}`
  await InvoiceService.recordPayment(invoiceId, {
    ...input,
    idempotencyKey
  })
  revalidatePath(`/admin/invoices/${invoiceId}`)
  revalidatePath("/admin/invoices")
}

export async function voidInvoiceAction(invoiceId: string, reason: string, actorId: string) {
  "use server"
  await InvoiceService.voidInvoice(invoiceId, reason, actorId)
  revalidatePath(`/admin/invoices/${invoiceId}`)
  revalidatePath("/admin/invoices")
}
