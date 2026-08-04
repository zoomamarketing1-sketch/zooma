import { requireStaffContext } from '@/modules/auth/application/staff-context'
import { getReviewDashboardData } from '@/modules/delivery/application/staff-dto'

export default async function Page() {
  const ctx = await requireStaffContext('design.review.read')
  const { pendingReviews } = await getReviewDashboardData(ctx.tenantId)

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Internal Review Dashboard</h1>
      <ul className="space-y-4">
        {pendingReviews.map(r => (
          <li key={r.id} className="border p-4 rounded shadow-sm flex justify-between items-center">
            <div>
              <p className="font-semibold">{r.title}</p>
              <p className="text-sm text-gray-500">Submitted: {r.submittedInternallyAt?.toLocaleDateString()}</p>
            </div>
            <a href={`/admin/delivery/review/${r.id}`} className="bg-blue-600 text-white px-4 py-2 rounded">Review</a>
          </li>
        ))}
      </ul>
      {pendingReviews.length === 0 && <p>No deliverables pending review.</p>}
    </div>
  )
}
