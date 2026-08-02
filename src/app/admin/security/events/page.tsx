import { requireAdminContext } from '@/modules/auth/application/admin-context'
import { prisma } from '@/lib/db/prisma'

export default async function SecurityEventsPage() {
  await requireAdminContext({ permission: 'admin.security.read' })
  
  const events = await prisma.securityEvent.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100
  })

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Security Events</h1>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Severity</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Source IP</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {events.map(event => (
              <tr key={event.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{event.createdAt.toISOString()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{event.eventType}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{event.severity}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{event.ipHash}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
