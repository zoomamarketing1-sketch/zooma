import { requireAdminContext } from '@/modules/auth/application/admin-context'
import { prisma } from '@/lib/db/prisma'
import { notFound } from 'next/navigation'

export default async function SecurityEventDetailPage({ params }: { params: { eventId: string } }) {
  await requireAdminContext({ permission: 'admin.security.read' })
  
  const event = await prisma.securityEvent.findUnique({
    where: { id: params.eventId }
  })

  if (!event) notFound()

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Event Details</h1>
      <pre className="bg-gray-100 p-4 rounded">{JSON.stringify(event, null, 2)}</pre>
    </div>
  )
}
