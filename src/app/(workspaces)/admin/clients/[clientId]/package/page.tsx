import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { prisma } from "@/lib/db/prisma"
import { notFound } from "next/navigation"

export default async function AdminClientPackageAssignmentPage({
  params,
}: {
  params: Promise<{ clientId: string }>
}) {
  await requireAdminContext({ permission: 'admin.dashboard.read' })
  const { clientId } = await params

  const tenant = await prisma.tenant.findUnique({
    where: { id: clientId },
    include: { packageAssignments: { include: { packageVersion: { include: { package: true } } } } }
  })

  if (!tenant) notFound()

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-white">إدارة باقة العميل: {tenant.name}</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <p className="text-slate-400">الباقات المعينة للعميل وتاريخ التعيين.</p>
      </div>
    </div>
  )
}
