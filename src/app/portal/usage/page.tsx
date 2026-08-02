import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"

export default async function ClientPortalUsagePage() {
  const ctx = await requireClientPortalContext()

  const records = await prisma.packageUsageRecord.findMany({
    where: { tenantId: ctx.tenant.id },
    orderBy: { lastUpdatedAt: 'desc' },
    take: 50
  })

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-white">استهلاك باقتي (Package Usage)</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <p className="text-slate-400">سجل الاستهلاك الخاص بالحساب ({records.length} سجل).</p>
      </div>
    </div>
  )
}
