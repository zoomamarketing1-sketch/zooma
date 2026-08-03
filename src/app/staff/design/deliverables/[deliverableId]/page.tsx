import { requireStaffContext } from '@/modules/auth/application/staff-context'
import { getDeliverableDetails } from '@/modules/delivery/application/staff-dto'
import { notFound } from 'next/navigation'

export default async function Page({ params }: { params: { deliverableId: string } }) {
  const ctx = await requireStaffContext('design.workspace.read')
  const deliverable = await getDeliverableDetails(ctx.tenantId, params.deliverableId, false)
  if (!deliverable) notFound()

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">{deliverable.title}</h1>
      <p className="mb-4">Status: <span className="font-semibold">{deliverable.status}</span></p>
      
      <h2 className="text-xl font-semibold mb-2">Versions</h2>
      <ul className="list-disc pl-5 mb-6">
        {deliverable.versions.map(v => (
          <li key={v.id}>Version {v.versionNumber} ({v.internalReviewStatus})</li>
        ))}
      </ul>
      
      <h2 className="text-xl font-semibold mb-2">Feedback</h2>
      <ul className="list-disc pl-5">
        {deliverable.feedback.map(f => (
          <li key={f.id}>{f.feedbackText}</li>
        ))}
      </ul>
    </div>
  )
}
