import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { prisma } from "@/lib/db/prisma"
import { notFound } from "next/navigation"

export default async function AdminPackageVersionDetailPage({
  params,
}: {
  params: Promise<{ packageId: string; versionId: string }>
}) {
  await requireAdminContext({ permission: 'admin.dashboard.read' })
  const { versionId } = await params

  const version = await prisma.servicePackageVersion.findUnique({
    where: { id: versionId },
    include: { package: true, entitlements: true }
  })

  if (!version) notFound()

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-white">{version.package.nameAr} - v{version.versionNumber}</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 space-y-4">
        <div><span className="text-slate-400">الحالة:</span> <span className="text-white">{version.status}</span></div>
        <div><span className="text-slate-400">عدد الاستحقاقات:</span> <span className="text-white">{version.entitlements.length}</span></div>
      </div>
    </div>
  )
}
