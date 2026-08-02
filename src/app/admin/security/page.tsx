import { requireAdminContext } from '@/modules/auth/application/admin-context'
import { prisma } from '@/lib/db/prisma'

export default async function SecurityDashboard() {
  await requireAdminContext({ permission: 'admin.security.read' })

  const activeBlocks = await prisma.securityBlock.count({
    where: { revokedAt: null, blockedUntil: { gt: new Date() } }
  })

  const pendingAppeals = await prisma.blockAppeal.count({
    where: { status: 'SUBMITTED' }
  })

  const recentEvents = await prisma.securityEvent.findMany({
    orderBy: { lastSeenAt: 'desc' },
    take: 10
  })

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Security Command Center</h1>
      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
          <h2 className="text-lg font-semibold text-red-900">Active Blocks</h2>
          <p className="text-4xl font-bold text-red-700">{activeBlocks}</p>
        </div>
        <div className="p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h2 className="text-lg font-semibold text-yellow-900">Pending Appeals</h2>
          <p className="text-4xl font-bold text-yellow-700">{pendingAppeals}</p>
        </div>
      </div>

      <h2 className="text-2xl font-bold mb-4">Recent Security Events</h2>
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Event</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Severity</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Count</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Seen</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {recentEvents.map(evt => (
              <tr key={evt.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{evt.eventType}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${evt.severity === 'HIGH' || evt.severity === 'CRITICAL' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                    {evt.severity}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{evt.count}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(evt.lastSeenAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
