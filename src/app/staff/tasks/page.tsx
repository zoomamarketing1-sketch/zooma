import { requireStaffContext } from '@/modules/auth/application/staff-context'
import { prisma } from '@/lib/db/prisma'
import { redirect } from 'next/navigation'

export default async function StaffTasksDashboard() {
  let ctx
  try {
    ctx = await requireStaffContext()
  } catch (e) {
    redirect('/login')
  }

  // Find all tasks assigned to the current staff member
  const assignments = await prisma.workAssignmentMember.findMany({
    where: { employeeId: ctx.userId, assignment: { taskId: { not: null }, status: 'ACTIVE' } },
    include: {
      assignment: {
        include: {
          task: {
            include: {
              project: true,
              checklists: true,
              blockers: true
            }
          }
        }
      }
    }
  })

  const tasks = assignments.map(a => a.assignment.task).filter(Boolean)

  return (
    <div className="p-8 min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <header className="mb-10">
        <h1 className="text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white mb-2">
          My Task Board
        </h1>
        <p className="text-lg text-neutral-500 dark:text-neutral-400">
          Manage your assigned tasks, update progress, and handle checklists.
        </p>
      </header>

      <div className="flex gap-6 overflow-x-auto pb-8 snap-x">
        {['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'].map(status => {
          const colTasks = tasks.filter((t: any) => t.status === status)
          return (
            <div key={status} className="flex-none w-80 sm:w-96 snap-start">
              <div className="bg-neutral-100/50 dark:bg-neutral-800/50 rounded-3xl p-4 min-h-[500px] border border-neutral-200 dark:border-neutral-700">
                <div className="flex items-center justify-between mb-4 px-2">
                  <h3 className="font-bold text-neutral-800 dark:text-neutral-200 uppercase tracking-wider text-sm">
                    {status.replace('_', ' ')}
                  </h3>
                  <span className="bg-white dark:bg-neutral-900 text-neutral-500 text-xs font-bold px-2 py-1 rounded-full shadow-sm">
                    {colTasks.length}
                  </span>
                </div>

                <div className="space-y-4">
                  {colTasks.map((task: any) => (
                    <div key={task.id} className="bg-white dark:bg-neutral-900 rounded-2xl p-5 shadow-sm border border-neutral-100 dark:border-neutral-800 hover:shadow-md transition-shadow group">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">
                          {task.project?.name}
                        </span>
                        {task.priority === 'HIGH' && (
                          <span className="flex h-2 w-2 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                          </span>
                        )}
                      </div>
                      
                      <h4 className="font-bold text-neutral-900 dark:text-white mb-2 leading-tight">
                        {task.title}
                      </h4>
                      
                      {task.checklists && task.checklists.length > 0 && (
                        <div className="mt-4 space-y-2">
                          <div className="text-xs font-bold text-neutral-500 mb-1">Checklist</div>
                          {task.checklists.map((c: any) => (
                            <div key={c.id} className="flex items-center gap-2">
                              <input type="checkbox" checked={c.completed} readOnly className="rounded border-neutral-300 text-blue-600 focus:ring-blue-600 h-3 w-3" />
                              <span className={`text-xs ${c.completed ? 'text-neutral-400 line-through' : 'text-neutral-700 dark:text-neutral-300'}`}>{c.text}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {task.blockers && task.blockers.some((b: any) => b.status === 'OPEN') && (
                        <div className="mt-4 p-2 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-100 dark:border-red-900/50">
                          <div className="text-xs font-bold text-red-600 dark:text-red-400 mb-1 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                            Blocked
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                  {colTasks.length === 0 && (
                    <div className="text-center py-10 text-sm font-medium text-neutral-400 border-2 border-dashed border-neutral-200 dark:border-neutral-700 rounded-2xl">
                      Empty
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
