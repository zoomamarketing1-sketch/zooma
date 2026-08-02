import { requireAdminContext } from '@/modules/auth/application/admin-context'
import { listAppeals } from '@/modules/security/application/appeal-service'

export default async function SecurityAppealsPage() {
  await requireAdminContext({ permission: 'admin.security.read' })
  
  const appeals = await listAppeals()

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Block Appeals</h1>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reference</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {appeals.map(appeal => (
              <tr key={appeal.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{appeal.publicReference}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{appeal.status}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{appeal.contactEmail}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{appeal.createdAt.toISOString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
