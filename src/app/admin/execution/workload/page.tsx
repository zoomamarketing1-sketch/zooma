import { requireAdminContext } from '@/modules/auth/application/admin-context'
import { prisma } from '@/lib/db/prisma'
import { redirect } from 'next/navigation'

export default async function WorkloadDashboard() {
  let ctx
  try {
    ctx = await requireAdminContext()
  } catch (e) {
    redirect('/login')
  }

  // Fetch all staff members with active assignments
  const activeAssignments = await prisma.workAssignmentMember.findMany({
    where: { assignment: { project: { tenantId: ctx.internalTenantId } } },
    include: {
      employee: true,
      assignment: { include: { task: true, project: true } }
    }
  })

  // Group by employee
  const employeeMap = new Map()
  for (const a of activeAssignments) {
    if (!employeeMap.has(a.employee.id)) {
      employeeMap.set(a.employee.id, {
        user: a.employee,
        assignments: []
      })
    }
    employeeMap.get(a.employee.id).assignments.push(a.assignment)
  }
  const staff = Array.from(employeeMap.values())

  return (
    <div className="p-8 min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <header className="mb-10">
        <h1 className="text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white mb-2">
          Staff Workload & Capacity
        </h1>
        <p className="text-lg text-neutral-500 dark:text-neutral-400">
          Analyze active assignments, availability, and impending deadlines across your team.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {staff.map((s) => (
          <div key={s.user.id} className="rounded-3xl bg-white dark:bg-neutral-800 shadow-xl shadow-neutral-200/50 dark:shadow-black/20 border border-neutral-100 dark:border-neutral-700/50 p-6">
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-neutral-100 dark:border-neutral-700">
              <div className="h-16 w-16 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center text-white text-xl font-bold shadow-inner">
                {s.user.name?.charAt(0) || 'U'}
              </div>
              <div>
                <h3 className="text-xl font-bold text-neutral-900 dark:text-white">{s.user.name}</h3>
                <p className="text-sm text-neutral-500 font-medium">{s.user.email}</p>
              </div>
            </div>

            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-bold text-neutral-700 dark:text-neutral-300">Active Work</span>
                <span className="inline-flex items-center rounded-full bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-700/10">
                  {s.assignments.length} assignments
                </span>
              </div>
            </div>

            <div className="space-y-3">
              {s.assignments.slice(0, 4).map((a: any) => (
                <div key={a.id} className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900/50 text-sm">
                  <div className="font-semibold text-neutral-800 dark:text-neutral-200 mb-1">{a.task?.title || a.project?.name || 'Assignment'}</div>
                  <div className="text-xs text-neutral-500">{a.task ? `Task in ${a.project?.name}` : 'Project Assignment'}</div>
                </div>
              ))}
              {s.assignments.length > 4 && (
                <div className="text-center pt-2 text-xs font-bold text-blue-600 dark:text-blue-400 cursor-pointer hover:underline">
                  View {s.assignments.length - 4} more
                </div>
              )}
            </div>
          </div>
        ))}
        {staff.length === 0 && (
          <div className="col-span-full py-20 text-center rounded-3xl border-2 border-dashed border-neutral-200 dark:border-neutral-800">
            <h3 className="text-xl font-bold text-neutral-900 dark:text-white">No active staff workload</h3>
            <p className="text-neutral-500 mt-2">Assign tasks to staff members to see their workload here.</p>
          </div>
        )}
      </div>
    </div>
  )
}
