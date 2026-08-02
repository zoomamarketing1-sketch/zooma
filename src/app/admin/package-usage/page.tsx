import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { prisma } from "@/lib/db/prisma"

export default async function AdminPackageUsagePage() {
  await requireAdminContext({ permission: 'admin.dashboard.read' })

  const usageRecords = await prisma.packageUsageRecord.findMany({
    orderBy: { lastUpdatedAt: 'desc' },
    take: 50,
    include: { tenant: true }
  })

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-white">استهلاك الباقات (Package Usage Inspection)</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <p className="text-slate-400">سجل استهلاك المميزات والاستحقاقات للعملاء ({usageRecords.length} سجل).</p>
      </div>
    </div>
  )
}
