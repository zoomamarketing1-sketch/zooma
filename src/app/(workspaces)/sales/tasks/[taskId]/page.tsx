import { requireSalesContext } from '@/modules/auth/application/sales-context'
import { prisma } from '@/lib/db/prisma'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export const metadata = {
  title: 'تفاصيل المهمة | مبيعات ZOOMA',
}

export default async function SalesTaskDetailPage({
  params,
}: {
  params: Promise<{ taskId: string }>
}) {
  const ctx = await requireSalesContext('sales.workspace.read')
  const { taskId } = await params

  const task = await prisma.salesTask.findUnique({
    where: { id: taskId },
    include: {
      lead: { select: { id: true, companyName: true } },
      opportunity: { select: { id: true, title: true } },
    },
  })

  if (!task) notFound()

  // Authorization check
  if (task.assignedUserId !== ctx.userId) {
    return (
      <div className="p-8 text-center bg-slate-900 border border-slate-850 rounded-xl" dir="rtl">
        <p className="text-red-400 text-sm">عذراً، لا تملك صلاحية للوصول لهذه المهمة.</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 text-right" dir="rtl">
      {/* Breadcrumb */}
      <div className="text-xs text-slate-400">
        <Link href="/sales/tasks" className="hover:text-white transition-colors">مهامي</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-300">{task.title}</span>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
        <h1 className="text-xl font-bold text-white">{task.title}</h1>
        {task.description && <p className="text-slate-300 text-sm">{task.description}</p>}

        <div className="border-t border-slate-800 pt-4 space-y-2 text-xs text-slate-400">
          <div>الأولوية: <span className="text-slate-200">{task.priority}</span></div>
          <div>الحالة: <span className="text-slate-200">{task.status}</span></div>
          {task.dueAt && <div>تاريخ الاستحقاق: <span className="text-slate-200">{new Date(task.dueAt).toLocaleDateString('ar-SA')}</span></div>}
        </div>
      </div>
    </div>
  )
}
