const fs = require('fs')

function updateStaffDesignDeliverables() {
  const content = `import { requireStaffContext } from '@/modules/auth/application/staff-context'
import { prisma } from '@/lib/db/prisma'
import Link from 'next/link'

export default async function Page() {
  const ctx = await requireStaffContext('design.workspace.read')
  const deliverables = await prisma.designDeliverable.findMany({
    where: { tenantId: ctx.tenantId, primaryDesignerId: ctx.userId },
    orderBy: { updatedAt: 'desc' }
  })

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">My Deliverables</h1>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr><th>Title</th><th>Status</th><th>Due</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {deliverables.map(d => (
            <tr key={d.id} className="border-t">
              <td className="py-2">{d.title}</td>
              <td className="py-2">{d.status}</td>
              <td className="py-2">{d.dueDate?.toLocaleDateString() || 'None'}</td>
              <td className="py-2"><Link href={\`/staff/design/deliverables/\${d.id}\`} className="text-blue-500 hover:underline">View</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
`
  fs.writeFileSync('src/app/staff/design/deliverables/page.tsx', content)
}

function updateStaffDesignDeliverableId() {
  const content = `import { requireStaffContext } from '@/modules/auth/application/staff-context'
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
`
  fs.writeFileSync('src/app/staff/design/deliverables/[deliverableId]/page.tsx', content)
}

function updateClientPortalDeliverables() {
  const content = `import { requireClientPortalContext } from '@/modules/auth/application/portal-context'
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
            <Link href={\`/portal/project/deliverables/\${d.id}\`} className="bg-blue-600 text-white px-4 py-2 rounded">
              View Deliverable
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}
`
  fs.writeFileSync('src/app/portal/project/deliverables/page.tsx', content)
}

function updateClientPortalDeliverableId() {
  const content = `import { requireClientPortalContext } from '@/modules/auth/application/portal-context'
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
`
  fs.writeFileSync('src/app/portal/project/deliverables/[deliverableId]/page.tsx', content)
}

function updateAdminDeliveryReview() {
  const content = `import { requireStaffContext } from '@/modules/auth/application/staff-context'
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
            <a href={\`/admin/delivery/review/\${r.id}\`} className="bg-blue-600 text-white px-4 py-2 rounded">Review</a>
          </li>
        ))}
      </ul>
      {pendingReviews.length === 0 && <p>No deliverables pending review.</p>}
    </div>
  )
}
`
  fs.writeFileSync('src/app/admin/delivery/review/page.tsx', content)
}

function updateStaffWorkload() {
  const content = `import { requireStaffContext } from '@/modules/auth/application/staff-context'
import { prisma } from '@/lib/db/prisma'

export default async function Page() {
  const ctx = await requireStaffContext('delivery.capacity.read')
  const activeAssignments = await prisma.workAssignment.count({ where: { tenantId: ctx.tenantId, status: 'ACTIVE' } })
  const openTasks = await prisma.task.count({ where: { tenantId: ctx.tenantId, status: 'OPEN' } })
  const pendingDeliverables = await prisma.designDeliverable.count({ where: { tenantId: ctx.tenantId, status: { in: ['IN_PROGRESS', 'DRAFT'] } } })

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Workload Dashboard</h1>
      <div className="grid grid-cols-3 gap-6">
        <div className="p-6 border rounded-lg shadow-sm bg-blue-50">
          <h2 className="text-lg font-semibold text-blue-800">Active Assignments</h2>
          <p className="text-3xl font-bold">{activeAssignments}</p>
        </div>
        <div className="p-6 border rounded-lg shadow-sm bg-orange-50">
          <h2 className="text-lg font-semibold text-orange-800">Open Tasks</h2>
          <p className="text-3xl font-bold">{openTasks}</p>
        </div>
        <div className="p-6 border rounded-lg shadow-sm bg-green-50">
          <h2 className="text-lg font-semibold text-green-800">Pending Deliverables</h2>
          <p className="text-3xl font-bold">{pendingDeliverables}</p>
        </div>
      </div>
    </div>
  )
}
`
  fs.writeFileSync('src/app/staff/workload/page.tsx', content)
  fs.writeFileSync('src/app/admin/delivery/workload/page.tsx', content.replace('/staff/workload/page.tsx', '/admin/delivery/workload/page.tsx'))
}

updateStaffDesignDeliverables()
updateStaffDesignDeliverableId()
updateClientPortalDeliverables()
updateClientPortalDeliverableId()
updateAdminDeliveryReview()
updateStaffWorkload()
console.log('UI Routes updated successfully.')
