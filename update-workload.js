const fs = require('fs')

function updateStaffWorkload() {
  const content = `import { requireStaffContext } from '@/modules/auth/application/staff-context'
import { prisma } from '@/lib/db/prisma'

export default async function Page() {
  const ctx = await requireStaffContext('delivery.capacity.read')
  const activeAssignments = await prisma.workAssignment.count({ where: { project: { tenantId: ctx.tenantId }, status: 'ACTIVE' } })
  const openTasks = await prisma.task.count({ where: { project: { tenantId: ctx.tenantId }, status: 'TODO' } })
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

updateStaffWorkload()
