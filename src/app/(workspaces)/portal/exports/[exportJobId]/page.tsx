import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"
import { notFound } from "next/navigation"

export default async function ClientPortalExportDetailPage({
  params,
}: {
  params: Promise<{ exportJobId: string }>
}) {
  const ctx = await requireClientPortalContext()
  const { exportJobId } = await params

  const job = await prisma.exportJob.findUnique({
    where: { id: exportJobId },
    include: { artifacts: { include: { fileAsset: true } } }
  })

  if (!job || job.tenantId !== ctx.tenant.id) notFound()

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-white">تفاصيل ملف التصدير</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 space-y-4">
        <div><span className="text-slate-400">نوع التصدير:</span> <span className="text-white">{job.exportType}</span></div>
        <div><span className="text-slate-400">الحالة:</span> <span className="text-white">{job.status}</span></div>
        {job.artifacts[0]?.fileAsset && (
          <div><span className="text-slate-400">اسم الملف:</span> <span className="text-white">{job.artifacts[0].fileAsset.filename}</span></div>
        )}
      </div>
    </div>
  )
}
