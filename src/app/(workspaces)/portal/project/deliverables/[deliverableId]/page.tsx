import { requireClientPortalContext } from '@/modules/auth/application/portal-context'
import { getDeliverableDetails } from '@/modules/delivery/application/staff-dto'
import { notFound } from 'next/navigation'

export default async function Page({ params }: { params: { deliverableId: string } }) {
  const ctx = await requireClientPortalContext()
  const deliverable = await getDeliverableDetails(ctx.tenant.id, params.deliverableId, true)
  if (!deliverable || !deliverable.clientVisible) notFound()

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">{deliverable.title}</h1>
      <p className="mb-4">Status: {deliverable.status}</p>
      
      <h2 className="text-xl font-semibold mb-2">Versions</h2>
      <ul className="list-disc pl-5 mb-6">
        {deliverable.versions.map(v => (
          <li key={v.id}>Version {v.versionNumber}</li>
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
