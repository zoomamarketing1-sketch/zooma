import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"

export default async function ClientPortalPackagePage() {
  const ctx = await requireClientPortalContext()

  const assignment = await prisma.clientPackageAssignment.findFirst({
    where: { tenantId: ctx.tenant.id, status: 'ACTIVE' },
    include: { packageVersion: { include: { package: true, entitlements: true } } }
  })

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-white">باقة الخدمة (Current Package)</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 space-y-4">
        {assignment ? (
          <div>
            <h2 className="text-xl font-bold text-white">{assignment.packageVersion.package.nameAr}</h2>
            <p className="text-slate-400">الإصدار v{assignment.packageVersion.versionNumber}</p>
          </div>
        ) : (
          <p className="text-slate-400">لا توجد باقة نشطة حالياً.</p>
        )}
      </div>
    </div>
  )
}
