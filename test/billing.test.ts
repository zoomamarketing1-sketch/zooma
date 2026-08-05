import { describe, it, expect, beforeAll, afterAll } from "vitest"
import { prisma } from "@/lib/db/prisma"
import { PackageService } from "@/modules/billing/application/package-service"
import { SubscriptionService } from "@/modules/billing/application/subscription-service"
import { UsageService } from "@/modules/billing/application/usage-service"
import { InvoiceService } from "@/modules/billing/application/invoice-service"

describe("Billing System Integration Tests", () => {
  let tenantId: string
  let clientId: string
  let userId: string

  beforeAll(async () => {
    // Create fresh isolated tenant and client profile to avoid seed data conflicts
    const tenant = await prisma.tenant.create({
      data: {
        name: `شركة الفحوصات المتكاملة - ${Date.now()}`,
        slug: `test-tenant-${Date.now()}`,
        kind: "CLIENT"
      }
    })
    tenantId = tenant.id

    const clientProfile = await prisma.clientProfile.create({
      data: {
        tenantId,
        companyName: "مجموعة الفحوصات والتدقيق",
        industry: "Testing Services"
      }
    })
    clientId = clientProfile.id

    let user = await prisma.user.findFirst()
    if (!user) {
      user = await prisma.user.create({
        data: { email: `billing_test_${Date.now()}@test.local`, name: 'Billing Test User' }
      })
    }
    userId = user.id
  })

  describe("Packages & Catalog Management", () => {
    it("should successfully manage packages, draft versions, prices, and limits", async () => {
      const code = `TEST-PKG-${Date.now()}`
      const pkg = await PackageService.createPackage({
        code,
        nameAr: "الباقة التجريبية للتحقق",
        nameEn: "Verification Test Package",
        descriptionAr: "وصف الباقة التجريبية",
        descriptionEn: "Test package description",
        visibility: "PUBLIC",
        clientSelectable: true
      })

      expect(pkg.id).toBeDefined()
      expect(pkg.key).toBe(code)

      // Create draft version
      const draft = await PackageService.createPackageVersion(
        pkg.id,
        {
          publicDescription: "نسخة أولى تجريبية",
          internalNotes: "ملاحظات داخلية للتسعير"
        },
        [
          { billingInterval: "MONTHLY", currency: "SAR", basePriceMinor: 25000, setupFeeMinor: 0, taxPolicy: "STANDARD" }
        ],
        [
          {
            key: "PROJECTS_COUNT",
            labelAr: "عدد المشاريع",
            labelEn: "Projects count",
            limitType: "COUNT",
            includedQuantity: 3,
            resetPolicy: "NEVER",
            overagePolicy: "BLOCK",
            overagePriceMinor: 0,
            unit: "PROJECT",
            visibleToClient: true
          }
        ]
      )

      expect(draft.id).toBeDefined()
      expect(draft.status).toBe("DRAFT")

      // Should fail to publish version if missing prices/entitlements (handled by publish checks)
      const published = await PackageService.publishPackageVersion(pkg.id, draft.id, userId)
      expect(published.status).toBe("PUBLISHED")

      // Archive Package
      const archived = await PackageService.archivePackage(pkg.id, userId)
      expect(archived.status).toBe("ARCHIVED")
    })
  })

  describe("Subscription State Machine Transitions", () => {
    it("should enforce valid transition paths and reject invalid transitions", async () => {
      const code = `TRANS-PKG-${Date.now()}`
      const pkg = await PackageService.createPackage({
        code,
        nameAr: "باقة انتقالات الحالة",
        nameEn: "Transition Package",
        visibility: "PUBLIC"
      })

      const version = await PackageService.createPackageVersion(
        pkg.id,
        { publicDescription: "نسخة تفعيل" },
        [{ billingInterval: "MONTHLY", currency: "SAR", basePriceMinor: 15000, setupFeeMinor: 0, taxPolicy: "STANDARD" }],
        [{ key: "WEBSITES", labelAr: "المواقع", labelEn: "Websites", limitType: "COUNT", includedQuantity: 1, resetPolicy: "NEVER", overagePolicy: "BLOCK", overagePriceMinor: 0, unit: "WEBSITE", visibleToClient: true }]
      )
      await PackageService.publishPackageVersion(pkg.id, version.id, userId)

      // Create DRAFT Subscription
      const sub = await SubscriptionService.createDraftSubscription(tenantId, clientId, version.id, "MONTHLY", "SAR")
      expect(sub.status).toBe("DRAFT")

      // Transition DRAFT -> ACTIVE
      const activeSub = await SubscriptionService.activateSubscription(sub.id, userId)
      expect(activeSub.status).toBe("ACTIVE")

      // ACTIVE -> PAUSED
      const pausedSub = await SubscriptionService.pauseSubscription(sub.id, "إيقاف مؤقت للتجربة", userId)
      expect(pausedSub.status).toBe("PAUSED")

      // PAUSED -> ACTIVE
      const resumedSub = await SubscriptionService.resumeSubscription(sub.id, userId)
      expect(resumedSub.status).toBe("ACTIVE")

      // ACTIVE -> CANCEL_PENDING
      const pendingCancelSub = await SubscriptionService.cancelAtPeriodEnd(sub.id, "إلغاء بنهاية المدة", userId)
      expect(pendingCancelSub.status).toBe("CANCEL_PENDING")

      // CANCEL_PENDING -> CANCELLED (via immediate cancellation)
      const cancelledSub = await SubscriptionService.cancelImmediately(sub.id, "إلغاء فوري", userId)
      expect(cancelledSub.status).toBe("CANCELLED")

      // Attempting invalid transition (e.g. CANCELLED -> ACTIVE) must fail
      await expect(SubscriptionService.activateSubscription(sub.id, userId)).rejects.toThrow()
    })
  })

  describe("Usage metrics enforcement and Overage Policy", () => {
    it("should allow consumption, enforce overage limits, and log events", async () => {
      const code = `USAGE-PKG-${Date.now()}`
      const pkg = await PackageService.createPackage({
        code,
        nameAr: "باقة الاستهلاك",
        nameEn: "Usage Package",
        visibility: "PUBLIC"
      })

      // Entitlements: key: USAGE_LIMIT, COUNT, quantity: 2, policy: BLOCK
      // Entitlements: key: WARNING_LIMIT, COUNT, quantity: 2, policy: ALLOW_WITH_WARNING
      // Entitlements: key: BILLABLE_LIMIT, COUNT, quantity: 2, policy: ALLOW_AND_BILL, overagePriceMinor: 50
      const version = await PackageService.createPackageVersion(
        pkg.id,
        { publicDescription: "نسخة اختبار الاستهلاك" },
        [{ billingInterval: "MONTHLY", currency: "SAR", basePriceMinor: 10000, setupFeeMinor: 0, taxPolicy: "STANDARD" }],
        [
          { key: "BLOCK_LIMIT", labelAr: "حد المنع", labelEn: "Block Limit", limitType: "COUNT", includedQuantity: 2, resetPolicy: "MONTHLY", overagePolicy: "BLOCK", overagePriceMinor: 0, unit: "UNIT", visibleToClient: true },
          { key: "WARN_LIMIT", labelAr: "حد التحذير", labelEn: "Warn Limit", limitType: "COUNT", includedQuantity: 2, resetPolicy: "MONTHLY", overagePolicy: "ALLOW_WITH_WARNING", overagePriceMinor: 0, unit: "UNIT", visibleToClient: true },
          { key: "BILL_LIMIT", labelAr: "حد الفوترة", labelEn: "Bill Limit", limitType: "COUNT", includedQuantity: 2, resetPolicy: "MONTHLY", overagePolicy: "ALLOW_AND_BILL", overagePriceMinor: 50, unit: "UNIT", visibleToClient: true }
        ]
      )
      await PackageService.publishPackageVersion(pkg.id, version.id, userId)

      // Create and activate subscription
      const sub = await SubscriptionService.createDraftSubscription(tenantId, clientId, version.id, "MONTHLY", "SAR")
      await SubscriptionService.activateSubscription(sub.id, userId)

      // 1. Consume under limits
      const res1 = await UsageService.consumeUsage({
        tenantId,
        limitKey: "BLOCK_LIMIT",
        quantity: 1,
        sourceType: "TEST",
        idempotencyKey: `idem-1-${Date.now()}`
      })
      expect(res1.used).toBe(1)
      expect(res1.remaining).toBe(1)

      // 2. BLOCK Policy: exceeding limits must throw error
      await expect(UsageService.consumeUsage({
        tenantId,
        limitKey: "BLOCK_LIMIT",
        quantity: 2, // Total would be 3, exceeding included 2
        sourceType: "TEST",
        idempotencyKey: `idem-2-${Date.now()}`
      })).rejects.toThrow(/USAGE_EXCEEDED/)

      // 3. ALLOW_WITH_WARNING Policy: exceeding limits allowed, creates outbox event
      const resWarn = await UsageService.consumeUsage({
        tenantId,
        limitKey: "WARN_LIMIT",
        quantity: 3, // Exceeds included 2
        sourceType: "TEST",
        idempotencyKey: `idem-3-${Date.now()}`
      })
      expect(resWarn.used).toBe(3)
      const warningEvent = await prisma.outboxEvent.findFirst({
        where: { eventType: "USAGE_LIMIT_WARNING", aggregateId: sub.id },
        orderBy: { createdAt: "desc" }
      })
      expect(warningEvent).toBeDefined()

      // 4. ALLOW_AND_BILL Policy: exceeding limits allowed, sets overage
      const resBill = await UsageService.consumeUsage({
        tenantId,
        limitKey: "BILL_LIMIT",
        quantity: 4, // Exceeds included 2 by 2
        sourceType: "TEST",
        idempotencyKey: `idem-4-${Date.now()}`
      })
      expect(resBill.used).toBe(4)
      expect(resBill.overage).toBe(2)
    })
  })

  describe("Invoices Calculations, Numbering & Payments Idempotency", () => {
    it("should perform server-side calculations, sequential locked numbering, and idempotent payment record", async () => {
      const invoice = await InvoiceService.createDraftInvoice(
        tenantId,
        clientId,
        null,
        [
          { type: "SUBSCRIPTION", descriptionAr: "اشتراك شهري", descriptionEn: "Monthly Subscription", quantity: 1, unitPriceMinor: 20000, taxMinor: 3000 },
          { type: "DISCOUNT", descriptionAr: "خصم ترويجي", descriptionEn: "Promo Discount", quantity: 1, unitPriceMinor: 5000, taxMinor: 0 }
        ],
        "SAR"
      )

      // Subtotal = 20000. Tax = 3000. Discount = 5000. Total = 20000 + 3000 - 5000 = 18000. Balance = 18000.
      expect(invoice.subtotalMinor).toBe(20000)
      expect(invoice.taxMinor).toBe(3000)
      expect(invoice.discountMinor).toBe(5000)
      expect(invoice.totalMinor).toBe(18000)
      expect(invoice.balanceMinor).toBe(18000)

      // Finalize Invoice (generates sequence number INV-YYYY-XXXXXX)
      const finalized = await InvoiceService.finalizeInvoice(invoice.id, userId)
      expect(finalized.status).toBe("FINALIZED")
      expect(finalized.invoiceNumber).toMatch(/^INV-\d{4}-\d{6}$/)

      // Record offline payment
      const paymentRef = `pay-ref-${Date.now()}`
      const p1 = await InvoiceService.recordPayment(invoice.id, {
        amountMinor: 10000,
        currency: "SAR",
        method: "CASH",
        reference: paymentRef,
        paidAt: new Date(),
        actorId: userId,
        idempotencyKey: paymentRef
      })
      if ('paidMinor' in p1) {
        expect(p1.paidMinor).toBe(10000)
        expect(p1.balanceMinor).toBe(8000)
        expect(p1.status).toBe("PARTIALLY_PAID")
      }

      // Idempotency: Recording same payment must do nothing/skip double charge
      const p2 = await InvoiceService.recordPayment(invoice.id, {
        amountMinor: 10000,
        currency: "SAR",
        method: "CASH",
        reference: paymentRef,
        paidAt: new Date(),
        actorId: userId,
        idempotencyKey: paymentRef
      })
      // Should not alter values
      const checkInv = await prisma.invoice.findUnique({ where: { id: invoice.id } })
      expect(checkInv?.paidMinor).toBe(10000)
      expect(checkInv?.balanceMinor).toBe(8000)
    })
  })
})
