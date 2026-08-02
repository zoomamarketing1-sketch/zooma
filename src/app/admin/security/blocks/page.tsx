import { requireAdminContext } from '@/modules/auth/application/admin-context'
import { prisma } from '@/lib/db/prisma'

export default async function SecurityBlocksPage() {
  await requireAdminContext({ permission: 'admin.security.read' })
  
  const blocks = await prisma.securityBlock.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100
  })

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Security Blocks</h1>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Value</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {blocks.map(block => (
              <tr key={block.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{block.blockType}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{block.scopeDigest}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {block.revokedAt ? 'REVOKED' : (block.blockedUntil && block.blockedUntil < new Date()) ? 'EXPIRED' : 'ACTIVE'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{block.createdAt.toISOString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
