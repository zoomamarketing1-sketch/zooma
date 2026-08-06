import { requireSalesContext } from '@/modules/auth/application/sales-context'
import { listSalesTasks } from '@/modules/crm/application/sales-task-service'
import Link from 'next/link'

export const metadata = {
  title: 'مهامي | مبيعات ZOOMA',
}

export default async function SalesTasksPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string }>
}) {
  const ctx = await requireSalesContext('sales.workspace.read')
  const sp = await searchParams
  const page = sp.page ? parseInt(sp.page, 10) : 1
  const status = sp.status ?? 'TODO'

  const result = await listSalesTasks(ctx.tenantId, { assignedUserId: ctx.userId, status, page })

  const buildUrl = (params: Record<string, string | undefined>) => {
    const p = new URLSearchParams()
    const merged = { page: '1', status, ...params }
    Object.entries(merged).forEach(([k, v]) => { if (v) p.set(k, v) })
    return `/sales/tasks?${p.toString()}`
  }

  return (
    <div className="space-y-6 text-right" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold text-white">مهام المبيعات</h1>
        <p className="text-slate-400 text-sm mt-1">قائمة المهام اليومية الموكلة إليك</p>
      </div>

      <div className="flex gap-2">
        {['TODO', 'IN_PROGRESS', 'COMPLETED'].map((s) => (
          <Link key={s} href={buildUrl({ status: s, page: '1' })}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              status === s ? 'bg-violet-600 text-white border-violet-600' : 'bg-slate-800/50 text-slate-400 border-slate-700 hover:text-white'
            }`}>
            {s === 'TODO' ? 'قيد الانتظار' : s === 'IN_PROGRESS' ? 'قيد العمل' : 'مكتملة'}
          </Link>
        ))}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        {result.tasks.length === 0 ? (
          <p className="text-slate-500 text-xs py-4 text-center">لا توجد مهام حالياً.</p>
        ) : (
          <div className="space-y-3">
            {result.tasks.map((task) => (
              <div key={task.id} className="flex justify-between items-center bg-slate-950 p-4 rounded-lg border border-slate-850">
                <div>
                  <span className="text-sm font-semibold text-white block">{task.title}</span>
                  {task.description && <span className="text-xs text-slate-400 block mt-1">{task.description}</span>}
                </div>
                <span className="text-xs text-slate-500">
                  {task.dueAt ? `مستحق في: ${new Date(task.dueAt).toLocaleDateString('ar-SA')}` : 'بدون تاريخ استحقاق'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
