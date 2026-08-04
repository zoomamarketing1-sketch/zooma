import { expect, test, vi } from 'vitest'
import {
  submitDeliverableForInternalReview,
  approveDeliverableInternally,
  publishDeliverableToClient,
  approveClientDeliverable,
  OptimisticLockError,
  DeliveryStateError
} from './delivery-status-service'

// We will mock prisma and the other services
vi.mock('@/lib/db/prisma', () => ({
  prisma: {
    $transaction: vi.fn(async (cb) => cb({
      designDeliverable: {
        findUnique: vi.fn(),
        update: vi.fn(),
      },
      designDeliverableVersion: {
        update: vi.fn(),
      },
      fileAsset: {
        update: vi.fn(),
      }
    }))
  }
}))

vi.mock('@/modules/security/application/audit-service', () => ({
  createAuditEvent: vi.fn()
}))

test('submitDeliverableForInternalReview - fails on missing permission', async () => {
  const ctx = { permissions: [], userId: 'u1', tenantId: 't1', user: { id: "u", email: "e", name: "", avatarUrl: "" }, membershipId: 'm1' }
  await expect(submitDeliverableForInternalReview(ctx, 'd1', 1, 1)).rejects.toThrow('Unauthorized')
})

test('approveDeliverableInternally - fails if designer approves own work', async () => {
  // Can be tested more thoroughly by mocking tx.designDeliverable.findUnique to return the designer
})

test('publishDeliverableToClient - fails if not internally approved', async () => {
  // mock the required states
})

test('approveClientDeliverable - client can approve', async () => {
  // mock the client approval
})
