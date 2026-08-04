import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { prisma } from "@/lib/db/prisma"
import { notFound } from "next/navigation"

export default async function AdminExportJobDetailPage({
  params,
}: {
  params: Promise<{ exportJobId: string }>
}) {
  await requireAdminContext({ permission: 'admin.dashboard.read' })
  const { exportJobId } = await params

  const job = await prisma.exportJob.findUnique({
    where: { id: exportJobId },
    include: { tenant: true, artifacts: { include: { fileAsset: true } } }
  })

  if (!job) notFound()

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-white">تفاصيل التصدير (Export Detail)</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 space-y-4">
        <div><span className="text-slate-400">معرف الطلب:</span> <span className="font-mono text-white">{job.id}</span></div>
        <div><span className="text-slate-400">العميل:</span> <span className="text-white">{job.tenant.name}</span></div>
        <div><span className="text-slate-400">نوع التصدير:</span> <span className="text-white">{job.exportType}</span></div>
        <div><span className="text-slate-400">الحالة:</span> <span className="text-white">{job.status}</span></div>
        {job.artifacts[0]?.fileAsset && (
          <div><span className="text-slate-400">اسم الملف:</span> <span className="text-white">{job.artifacts[0].fileAsset.filename}</span></div>
        )}
      </div>
    </div>
  )
}
