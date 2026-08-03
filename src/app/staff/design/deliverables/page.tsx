import { requireStaffContext } from '@/modules/auth/application/staff-context'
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
              <td className="py-2"><Link href={`/staff/design/deliverables/${d.id}`} className="text-blue-500 hover:underline">View</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
