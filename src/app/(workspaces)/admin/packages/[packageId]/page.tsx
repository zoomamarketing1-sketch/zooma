import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { prisma } from "@/lib/db/prisma"
import { notFound } from "next/navigation"

export default async function AdminPackageDetailPage({
  params,
}: {
  params: Promise<{ packageId: string }>
}) {
  await requireAdminContext({ permission: 'admin.dashboard.read' })
  const { packageId } = await params

  const pkg = await prisma.servicePackage.findUnique({
    where: { id: packageId },
    include: { versions: true }
  })

  if (!pkg) notFound()

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-white">{pkg.nameAr} ({pkg.nameEn})</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 space-y-4">
        <div><span className="text-slate-400">الحالة:</span> <span className="text-white">{pkg.status}</span></div>
        <div><span className="text-slate-400">عدد النسخ:</span> <span className="text-white">{pkg.versions.length}</span></div>
      </div>
    </div>
  )
}
