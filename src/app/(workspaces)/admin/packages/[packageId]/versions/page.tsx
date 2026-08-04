import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { prisma } from "@/lib/db/prisma"

export default async function AdminPackageVersionsPage({
  params,
}: {
  params: Promise<{ packageId: string }>
}) {
  await requireAdminContext({ permission: 'admin.dashboard.read' })
  const { packageId } = await params

  const versions = await prisma.servicePackageVersion.findMany({
    where: { packageId },
    orderBy: { versionNumber: 'desc' }
  })

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-white">نسخ الباقة (Package Versions)</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <ul className="space-y-2">
          {versions.map(v => (
            <li key={v.id} className="text-slate-300">الإصدار: v{v.versionNumber} - الحالة: {v.status}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
