import { requireAdminContext } from '@/modules/auth/application/admin-context'
import { prisma } from '@/lib/db/prisma'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function AdminExecutionDashboard() {
  let ctx
  try {
    ctx = await requireAdminContext()
  } catch (e) {
    redirect('/login')
  }

  const projects = await prisma.project.findMany({
    where: { tenantId: ctx.internalTenantId, status: { not: 'COMPLETED' } },
    include: {
      tasks: true,
      blockers: { where: { status: 'OPEN' } }
    }
  })

  return (
    <div className="p-8 min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white mb-2">
            Execution Boards
          </h1>
          <p className="text-lg text-neutral-500 dark:text-neutral-400">
            Monitor active projects, task lifecycles, and open blockers across the workspace.
          </p>
        </div>
        <Link
          href="/admin/execution/workload"
          className="inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-all active:scale-95"
        >
          View Staff Workload
        </Link>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {projects.map((project) => (
          <div key={project.id} className="relative group overflow-hidden rounded-3xl bg-white dark:bg-neutral-800 shadow-xl shadow-neutral-200/50 dark:shadow-black/20 border border-neutral-100 dark:border-neutral-700/50 p-8 transition-all hover:-translate-y-1 hover:shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-neutral-900 dark:text-white mb-1">{project.name}</h2>
                  <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                    {project.status}
                  </span>
                </div>
                {project.blockers.length > 0 && (
                  <span className="inline-flex items-center gap-x-1.5 rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-700">
                    <svg className="h-2 w-2 fill-red-500 animate-pulse" viewBox="0 0 6 6" aria-hidden="true"><circle cx="3" cy="3" r="3" /></svg>
                    {project.blockers.length} Blockers
                  </span>
                )}
              </div>

              <div className="grid grid-cols-4 gap-4 mb-6">
                {['BACKLOG', 'READY', 'IN_PROGRESS', 'DONE'].map((status) => {
                  const count = project.tasks.filter((t) => t.status === status).length
                  return (
                    <div key={status} className="bg-neutral-50 dark:bg-neutral-900 rounded-2xl p-4 text-center border border-neutral-100 dark:border-neutral-800">
                      <div className="text-3xl font-black text-neutral-900 dark:text-white mb-1">{count}</div>
                      <div className="text-[10px] font-bold tracking-wider text-neutral-500 uppercase">{status.replace('_', ' ')}</div>
                    </div>
                  )
                })}
              </div>
              
              <div className="space-y-3">
                {project.tasks.slice(0, 3).map((task) => (
                  <div key={task.id} className="flex items-center justify-between p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-100 dark:border-neutral-800">
                    <div className="font-medium text-neutral-800 dark:text-neutral-200">{task.title}</div>
                    <span className="text-xs font-semibold px-2 py-1 bg-white dark:bg-neutral-800 rounded shadow-sm text-neutral-600 dark:text-neutral-400">
                      {task.status}
                    </span>
                  </div>
                ))}
                {project.tasks.length > 3 && (
                  <div className="text-center pt-2 text-sm text-neutral-500 font-medium">
                    + {project.tasks.length - 3} more tasks
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        {projects.length === 0 && (
          <div className="col-span-full py-20 text-center rounded-3xl border-2 border-dashed border-neutral-200 dark:border-neutral-800">
            <h3 className="text-xl font-bold text-neutral-900 dark:text-white">No active projects</h3>
            <p className="text-neutral-500 mt-2">Create a project to start managing tasks and workflows.</p>
          </div>
        )}
      </div>
    </div>
  )
}
