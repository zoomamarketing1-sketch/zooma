import { requireClientPortalContext } from '@/modules/auth/application/portal-context'
import { getClientDeliverables } from '@/modules/delivery/application/staff-dto'
import Link from 'next/link'

export default async function Page() {
  const ctx = await requireClientPortalContext()
  const deliverables = await getClientDeliverables(ctx.tenant.id)

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Project Deliverables</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {deliverables.map(d => (
          <div key={d.id} className="border p-4 rounded-lg shadow-sm">
            <h2 className="text-lg font-semibold">{d.title}</h2>
            <p className="text-gray-600 mb-4">{d.status}</p>
            <Link href={`/portal/project/deliverables/${d.id}`} className="bg-blue-600 text-white px-4 py-2 rounded">
              View Deliverable
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}
