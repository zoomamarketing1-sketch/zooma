import { requireAdminContext } from '@/modules/auth/application/admin-context'
import { prisma } from '@/lib/db/prisma'
import { notFound } from 'next/navigation'

export default async function SecurityAppealDetailPage({ params }: { params: { appealId: string } }) {
  await requireAdminContext({ permission: 'admin.security.read' })
  
  const appeal = await prisma.blockAppeal.findUnique({
    where: { id: params.appealId }
  })

  if (!appeal) notFound()

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Appeal Details</h1>
      <pre className="bg-gray-100 p-4 rounded">{JSON.stringify(appeal, null, 2)}</pre>
    </div>
  )
}
