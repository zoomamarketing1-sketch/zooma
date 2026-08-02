import { requireAdminContext } from '@/modules/auth/application/admin-context'
import { prisma } from '@/lib/db/prisma'
import { notFound } from 'next/navigation'

export default async function SecurityBlockDetailPage({ params }: { params: { blockId: string } }) {
  await requireAdminContext({ permission: 'admin.security.read' })
  
  const block = await prisma.securityBlock.findUnique({
    where: { id: params.blockId }
  })

  if (!block) notFound()

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Block Details</h1>
      <pre className="bg-gray-100 p-4 rounded">{JSON.stringify(block, null, 2)}</pre>
    </div>
  )
}
