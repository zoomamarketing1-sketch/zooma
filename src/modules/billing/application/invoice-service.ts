import { prisma } from '@/lib/db/prisma';
import { Prisma, InvoicePayment } from '@prisma/client';

export interface InvoiceLineInput {
  type: 'SUBSCRIPTION' | 'SETUP_FEE' | 'OVERAGE' | 'DISCOUNT' | 'TAX' | 'CUSTOM_SERVICE' | 'CREDIT' | 'ADJUSTMENT';
  descriptionAr: string;
  descriptionEn: string;
  quantity: number;
  unitPriceMinor: number;
  taxMinor?: number;
  sourceType?: string;
  sourceId?: string;
  periodStart?: Date;
  periodEnd?: Date;
}

export class InvoiceService {
  static async createDraftInvoice(
    tenantId: string,
    clientId: string,
    subscriptionId: string | null,
    lines: InvoiceLineInput[],
    currency = 'SAR'
  ) {
    return await prisma.$transaction(async (tx) => {
      // Create draft invoice with placeholder number
      const draftNumber = `DRAFT-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

      const invoice = await tx.invoice.create({
        data: {
          tenantId,
          clientId,
          subscriptionId,
          invoiceNumber: draftNumber,
          currency,
          status: 'DRAFT',
        },
      });

      if (lines.length > 0) {
        await tx.invoiceLineItem.createMany({
          data: lines.map((l) => {
            const subtotal = l.quantity * l.unitPriceMinor;
            const tax = l.taxMinor ?? 0;
            const total = subtotal + tax;

            return {
              invoiceId: invoice.id,
              type: l.type,
              descriptionAr: l.descriptionAr,
              descriptionEn: l.descriptionEn,
              quantity: l.quantity,
              unitPriceMinor: l.unitPriceMinor,
              subtotalMinor: subtotal,
              taxMinor: tax,
              totalMinor: total,
              sourceType: l.sourceType,
              sourceId: l.sourceId,
              periodStart: l.periodStart,
              periodEnd: l.periodEnd,
            };
          }),
        });
      }

      // Perform initial recalculation
      return await this.recalculateInvoiceInternal(invoice.id, tx);
    });
  }

  static async addInvoiceLine(invoiceId: string, line: InvoiceLineInput) {
    return await prisma.$transaction(async (tx) => {
      const inv = await tx.invoice.findUnique({ where: { id: invoiceId } });
      if (!inv) throw new Error('Invoice not found');
      if (inv.status !== 'DRAFT') throw new Error('Cannot edit lines on a non-draft invoice');

      const subtotal = line.quantity * line.unitPriceMinor;
      const tax = line.taxMinor ?? 0;
      const total = subtotal + tax;

      await tx.invoiceLineItem.create({
        data: {
          invoiceId,
          type: line.type,
          descriptionAr: line.descriptionAr,
          descriptionEn: line.descriptionEn,
          quantity: line.quantity,
          unitPriceMinor: line.unitPriceMinor,
          subtotalMinor: subtotal,
          taxMinor: tax,
          totalMinor: total,
          sourceType: line.sourceType,
          sourceId: line.sourceId,
          periodStart: line.periodStart,
          periodEnd: line.periodEnd,
        },
      });

      return await this.recalculateInvoiceInternal(invoiceId, tx);
    });
  }

  static async removeDraftInvoiceLine(invoiceId: string, lineId: string) {
    return await prisma.$transaction(async (tx) => {
      const inv = await tx.invoice.findUnique({ where: { id: invoiceId } });
      if (!inv) throw new Error('Invoice not found');
      if (inv.status !== 'DRAFT') throw new Error('Cannot edit lines on a non-draft invoice');

      await tx.invoiceLineItem.delete({
        where: { id: lineId, invoiceId },
      });

      return await this.recalculateInvoiceInternal(invoiceId, tx);
    });
  }

  private static async recalculateInvoiceInternal(invoiceId: string, tx: Prisma.TransactionClient) {
    const lines = await tx.invoiceLineItem.findMany({ where: { invoiceId } });

    let subtotal = 0;
    let tax = 0;
    let discount = 0;

    for (const l of lines) {
      if (l.type === 'DISCOUNT') {
        discount += Math.abs(l.totalMinor);
      } else {
        subtotal += l.subtotalMinor;
        tax += l.taxMinor;
      }
    }

    const total = Math.max(0, subtotal + tax - discount);

    // Get current paid amount
    const payments = await tx.invoicePayment.findMany({
      where: { invoiceId, status: 'COMPLETED' },
    });
    const paid = payments.reduce((acc: number, p: InvoicePayment) => acc + p.amountMinor, 0);
    const balance = Math.max(0, total - paid);

    return await tx.invoice.update({
      where: { id: invoiceId },
      data: {
        subtotalMinor: subtotal,
        taxMinor: tax,
        discountMinor: discount,
        totalMinor: total,
        paidMinor: paid,
        balanceMinor: balance,
      },
      include: { lines: true, payments: true },
    });
  }

  static async recalculateDraftInvoice(invoiceId: string) {
    return await prisma.$transaction(async (tx) => {
      const inv = await tx.invoice.findUnique({ where: { id: invoiceId } });
      if (!inv) throw new Error('Invoice not found');
      if (inv.status !== 'DRAFT') throw new Error('Recalculation is only for draft invoices');
      return await this.recalculateInvoiceInternal(invoiceId, tx);
    });
  }

  static async finalizeInvoice(invoiceId: string, actorId: string) {
    return await prisma.$transaction(async (tx) => {
      const inv = await tx.invoice.findUnique({
        where: { id: invoiceId },
        include: { lines: true },
      });
      if (!inv) throw new Error('Invoice not found');
      if (inv.status !== 'DRAFT') throw new Error('Invoice is already finalized');
      if (inv.lines.length === 0) throw new Error('Cannot finalize invoice without line items');

      // Generate invoice number sequence INV-YYYY-XXXXXX
      const year = new Date().getFullYear();
      const scope = `INV-${year}`;

      const sequence = await tx.invoiceSequence.upsert({
        where: { scope },
        create: { scope, current: 1 },
        update: { current: { increment: 1 } },
      });

      const nextNumber = `${scope}-${String(sequence.current).padStart(6, '0')}`;

      // Update invoice to finalized
      const updated = await tx.invoice.update({
        where: { id: invoiceId },
        data: {
          invoiceNumber: nextNumber,
          status: 'FINALIZED',
          finalizedAt: new Date(),
        },
      });

      await tx.invoiceStatusHistory.create({
        data: {
          invoiceId,
          status: 'FINALIZED',
          changedBy: actorId,
          reason: 'Initial Finalization',
        },
      });

      await tx.auditEvent.create({
        data: {
          eventType: 'INVOICE_FINALIZED',
          actorUserId: actorId,
          resourceType: 'INVOICE',
          resourceId: invoiceId,
          tenantId: inv.tenantId,
          metadata: { invoiceNumber: nextNumber },
        },
      });

      await tx.outboxEvent.create({
        data: {
          eventType: 'INVOICE_FINALIZED',
          aggregateId: invoiceId,
          payload: { invoiceId, invoiceNumber: nextNumber, tenantId: inv.tenantId },
        },
      });

      return updated;
    });
  }

  static async sendInvoice(invoiceId: string, actorId: string) {
    return await prisma.$transaction(async (tx) => {
      const inv = await tx.invoice.findUnique({ where: { id: invoiceId } });
      if (!inv) throw new Error('Invoice not found');
      if (inv.status === 'DRAFT') throw new Error('Cannot send a draft invoice');

      const updated = await tx.invoice.update({
        where: { id: invoiceId },
        data: {
          status: 'SENT',
          sentAt: new Date(),
        },
      });

      await tx.invoiceStatusHistory.create({
        data: {
          invoiceId,
          status: 'SENT',
          changedBy: actorId,
        },
      });

      await tx.auditEvent.create({
        data: {
          eventType: 'INVOICE_SENT',
          actorUserId: actorId,
          resourceType: 'INVOICE',
          resourceId: invoiceId,
          tenantId: inv.tenantId,
        },
      });

      return updated;
    });
  }

  static async recordPayment(
    invoiceId: string,
    input: {
      amountMinor: number;
      currency: string;
      method: 'CASH' | 'CLICK' | 'BANK_TRANSFER' | 'MANUAL';
      reference: string;
      paidAt: Date;
      actorId: string;
      idempotencyKey: string;
    }
  ) {
    return await prisma.$transaction(async (tx) => {
      // 1. Idempotency Check
      const existingPayment = await tx.invoicePayment.findFirst({
        where: { invoiceId, reference: input.reference },
      });
      if (existingPayment) {
        return { success: true, alreadyProcessed: true };
      }

      // 2. Fetch Invoice
      const inv = await tx.invoice.findUnique({ where: { id: invoiceId } });
      if (!inv) throw new Error('Invoice not found');

      // Validations
      const validStatuses = ['FINALIZED', 'SENT', 'PARTIALLY_PAID', 'OVERDUE'];
      if (!validStatuses.includes(inv.status)) {
        throw new Error('PAYMENT_ERROR: Invoice not in a payable state');
      }
      if (inv.currency !== input.currency) throw new Error('PAYMENT_ERROR: Currency mismatch');
      if (input.amountMinor <= 0) throw new Error('PAYMENT_ERROR: Amount must be positive');
      if (input.amountMinor > inv.balanceMinor) throw new Error('PAYMENT_ERROR: Overpayment not allowed');

      // 3. Create Payment Record
      await tx.invoicePayment.create({
        data: {
          invoiceId,
          amountMinor: input.amountMinor,
          currency: input.currency,
          method: input.method,
          reference: input.reference,
          paidAt: input.paidAt,
          recordedByUserId: input.actorId,
        },
      });

      // 4. Update balance & status
      const nextPaid = inv.paidMinor + input.amountMinor;
      const nextBalance = inv.totalMinor - nextPaid;
      const nextStatus = nextBalance === 0 ? 'PAID' : 'PARTIALLY_PAID';

      const updated = await tx.invoice.update({
        where: { id: invoiceId },
        data: {
          status: nextStatus,
          paidMinor: nextPaid,
          balanceMinor: nextBalance,
          paidAt: nextStatus === 'PAID' ? new Date() : null,
        },
      });

      await tx.invoiceStatusHistory.create({
        data: {
          invoiceId,
          status: nextStatus,
          changedBy: input.actorId,
          reason: `Recorded payment of ${input.amountMinor}`,
        },
      });

      // Audit & Outbox
      await tx.auditEvent.create({
        data: {
          eventType: 'INVOICE_PAYMENT_RECORDED',
          actorUserId: input.actorId,
          resourceType: 'INVOICE',
          resourceId: invoiceId,
          tenantId: inv.tenantId,
          metadata: { amountMinor: input.amountMinor, method: input.method },
        },
      });

      await tx.outboxEvent.create({
        data: {
          eventType: 'INVOICE_PAYMENT_RECORDED',
          aggregateId: invoiceId,
          payload: { invoiceId, amountMinor: input.amountMinor, nextStatus, tenantId: inv.tenantId },
        },
      });

      return updated;
    });
  }

  static async voidInvoice(invoiceId: string, reason: string, actorId: string) {
    return await prisma.$transaction(async (tx) => {
      const inv = await tx.invoice.findUnique({ where: { id: invoiceId } });
      if (!inv) throw new Error('Invoice not found');
      if (inv.status === 'PAID') throw new Error('Cannot void a fully paid invoice');

      const updated = await tx.invoice.update({
        where: { id: invoiceId },
        data: { status: 'VOID', voidedAt: new Date() },
      });

      await tx.invoiceStatusHistory.create({
        data: {
          invoiceId,
          status: 'VOID',
          changedBy: actorId,
          reason,
        },
      });

      await tx.auditEvent.create({
        data: {
          eventType: 'INVOICE_VOIDED',
          actorUserId: actorId,
          resourceType: 'INVOICE',
          resourceId: invoiceId,
          tenantId: inv.tenantId,
          metadata: { reason },
        },
      });

      return updated;
    });
  }

  static async cancelDraftInvoice(invoiceId: string, _actorId: string) {
    return await prisma.$transaction(async (tx) => {
      const inv = await tx.invoice.findUnique({ where: { id: invoiceId } });
      if (!inv) throw new Error('Invoice not found');
      if (inv.status !== 'DRAFT') throw new Error('Only draft invoices can be cancelled');

      const updated = await tx.invoice.update({
        where: { id: invoiceId },
        data: { status: 'CANCELLED', cancelledAt: new Date() },
      });

      return updated;
    });
  }
}
