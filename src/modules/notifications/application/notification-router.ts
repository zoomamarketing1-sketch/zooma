import { createNotification } from './notification-service'
import { prisma } from '@/lib/db/prisma'

export async function notifyLeadAssigned(leadId: string, agentId: string) {
  const lead = await prisma.lead.findUnique({ where: { id: leadId } })
  if (!lead) return

  await createNotification({
    userId: agentId,
    tenantId: lead.tenantId,
    type: 'lead.assigned',
    category: 'CRM',
    title: 'تم تعيين عميل محتمل جديد',
    body: `تم تعيين العميل المحتمل "${lead.companyName}" لك.`,
    actionUrl: `/sales/leads/${leadId}`,
    dedupeKey: `lead-assigned-${leadId}-${agentId}`
  })
}

export async function notifyOpportunityStageChanged(opportunityId: string, stageNameAr: string) {
  const opp = await prisma.opportunity.findUnique({
    where: { id: opportunityId }
  })
  if (!opp || !opp.assignedAgentId) return

  await createNotification({
    userId: opp.assignedAgentId,
    tenantId: opp.tenantId,
    type: 'opportunity.stage_changed',
    category: 'CRM',
    title: 'تحديث حالة فرصة المبيعات',
    body: `تم نقل فرصة المبيعات "${opp.title}" إلى المرحلة: ${stageNameAr}.`,
    actionUrl: `/sales/deals/${opportunityId}`,
    dedupeKey: `opp-stage-${opportunityId}-${opp.pipelineStageId}`
  })
}

export async function notifyQuoteStatusChanged(quoteId: string, status: string) {
  const quote = await prisma.quote.findUnique({
    where: { id: quoteId },
    include: { assignedAgent: true }
  })
  if (!quote || !quote.assignedAgentId) return

  let title = 'تحديث حالة عرض السعر'
  let body = `تم تحديث حالة عرض السعر ${quote.quoteNumber} إلى: ${status}`
  if (status === 'ACCEPTED') {
    title = 'تم قبول عرض السعر 🎉'
    body = `تم قبول عرض السعر ${quote.quoteNumber} من قبل العميل.`
  } else if (status === 'REJECTED') {
    title = 'تم رفض عرض السعر'
    body = `تم رفض عرض السعر ${quote.quoteNumber} من قبل العميل.`
  }

  await createNotification({
    userId: quote.assignedAgentId,
    tenantId: quote.tenantId,
    type: `quote.${status.toLowerCase()}`,
    category: 'CRM',
    title,
    body,
    actionUrl: `/sales/quotes/${quoteId}`,
    dedupeKey: `quote-status-${quoteId}-${status}`
  })
}

export async function notifyTaskAssigned(taskId: string, assigneeId: string, workspace: 'staff' | 'sales') {
  if (workspace === 'sales') {
    const task = await prisma.salesTask.findUnique({ where: { id: taskId } })
    if (!task) return
    await createNotification({
      userId: assigneeId,
      tenantId: task.tenantId,
      type: 'sales_task.assigned',
      category: 'CRM',
      title: 'تم تعيين مهمة مبيعات جديدة',
      body: `تم تعيين المهمة "${task.title}" لك.`,
      actionUrl: `/sales/tasks/${taskId}`,
      dedupeKey: `sales-task-assigned-${taskId}-${assigneeId}`
    })
  } else {
    // For general staff tasks
    // Wait, let's check what model is used for staff tasks. In Zoomamarketing, is it Project or WorkAssignment or Task?
    // Let's check what model represents tasks in staff workspace. In prisma/schema.prisma there is no model Task.
    // Wait, let's look at the staff pages: src/app/(workspaces)/staff/tasks/page.tsx. Let's see what is imported or viewed there.
  }
}

export async function notifyCommissionAccrued(accrualId: string, agentId: string, amountFormatted: string) {
  const accrual = await prisma.commissionAccrual.findUnique({ where: { id: accrualId } })
  if (!accrual) return

  await createNotification({
    userId: agentId,
    tenantId: accrual.tenantId,
    type: 'commission.accrued',
    category: 'CRM',
    title: 'عمولة مستحقة جديدة 💰',
    body: `تم تسجيل عمولة جديدة لك بمبلغ ${amountFormatted}.`,
    actionUrl: `/sales/commissions`,
    dedupeKey: `commission-accrued-${accrualId}`
  })
}

export async function notifyTicketAssigned(ticketId: string, assigneeId: string) {
  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } })
  if (!ticket) return

  await createNotification({
    userId: assigneeId,
    tenantId: ticket.tenantId,
    type: 'task.assigned',
    category: 'TASK',
    title: 'تم تعيين مهمة جديدة',
    body: `تم تعيين المهمة "${ticket.subject}" لك.`,
    actionUrl: `/staff/tasks/${ticketId}`,
    dedupeKey: `ticket-assigned-${ticketId}-${assigneeId}`
  })
}

export async function notifyInvoiceOverdue(invoiceId: string, adminUserId: string) {
  const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } })
  if (!invoice) return

  await createNotification({
    userId: adminUserId,
    tenantId: invoice.tenantId,
    type: 'invoice.overdue',
    category: 'BILLING',
    title: 'فاتورة متأخرة السداد ⚠️',
    body: `الفاتورة رقم ${invoice.invoiceNumber} متأخرة السداد حالياً.`,
    actionUrl: `/admin/invoices/${invoiceId}`,
    dedupeKey: `invoice-overdue-${invoiceId}`
  })
}
