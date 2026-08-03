import { requireClientPortalContext } from '@/modules/auth/application/portal-context'
import { prisma } from '@/lib/db/prisma'
import { redirect } from 'next/navigation'

export default async function ClientProgressDashboard({ searchParams }: { searchParams: { projectId?: string } }) {
  let ctx
  try {
    ctx = await requireClientPortalContext()
  } catch (e) {
    redirect('/login')
  }

  const projectId = searchParams.projectId

  let project = null
  let projects = await prisma.project.findMany({
    where: { tenantId: ctx.membership.tenantId }
  })

  if (projectId) {
    project = await prisma.project.findUnique({
      where: { id: projectId, tenantId: ctx.membership.tenantId },
      include: {
        milestones: { where: { clientVisible: true }, orderBy: { displayOrder: 'asc' } },
        progressUpdates: { where: { visibility: 'CLIENT_VISIBLE' }, orderBy: { publishedAt: 'desc' } },
        clientActionRequests: { orderBy: { createdAt: 'desc' } }
      }
    })
  } else if (projects.length > 0) {
    redirect(`/portal/project/progress?projectId=${projects[0].id}`)
  }

  return (
    <div className="p-4 md:p-8 min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white mb-2">
            Project Progress
          </h1>
          <p className="text-lg text-neutral-500 dark:text-neutral-400">
            Track milestones, recent updates, and actions required for your project.
          </p>
        </div>
        
        {projects.length > 1 && (
          <select 
            className="rounded-xl border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-sm focus:border-blue-500 focus:ring-blue-500"
            defaultValue={projectId}
            // Add client-side navigation in a real component, doing this as a static view
          >
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        )}
      </header>

      {!project ? (
        <div className="py-20 text-center rounded-3xl border-2 border-dashed border-neutral-200 dark:border-neutral-800">
          <h3 className="text-xl font-bold text-neutral-900 dark:text-white">No active projects</h3>
          <p className="text-neutral-500 mt-2">You don't have any active projects at the moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-8">
            {/* Milestones */}
            <section className="bg-white dark:bg-neutral-800 rounded-3xl p-8 shadow-xl shadow-neutral-200/50 dark:shadow-black/20 border border-neutral-100 dark:border-neutral-700/50">
              <h2 className="text-2xl font-bold text-neutral-900 dark:text-white mb-6">Milestones</h2>
              <div className="space-y-6 relative before:absolute before:inset-0 before:ml-4 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-neutral-200 dark:before:via-neutral-700 before:to-transparent">
                {project.milestones.map((milestone: any, idx: number) => {
                  const isDone = milestone.status === 'COMPLETED'
                  return (
                    <div key={milestone.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full border-4 border-white dark:border-neutral-800 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm">
                        {isDone ? (
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                        ) : (
                          <span className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
                        )}
                      </div>
                      
                      <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-100 dark:border-neutral-700/50 shadow-sm">
                        <div className="flex justify-between items-center mb-1">
                          <h3 className="font-bold text-neutral-900 dark:text-white">{milestone.title}</h3>
                          <span className={`text-[10px] font-bold tracking-wider uppercase px-2 py-1 rounded-full ${isDone ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                            {milestone.status}
                          </span>
                        </div>
                        {milestone.description && (
                          <p className="text-sm text-neutral-500">{milestone.description}</p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
              {project.milestones.length === 0 && (
                <div className="text-center text-neutral-500 italic py-4">No milestones defined yet.</div>
              )}
            </section>

            {/* Updates */}
            <section>
              <h2 className="text-2xl font-bold text-neutral-900 dark:text-white mb-6 px-2">Recent Updates</h2>
              <div className="space-y-4">
                {project.progressUpdates.map((update: any) => (
                  <div key={update.id} className="bg-white dark:bg-neutral-800 rounded-3xl p-6 shadow-md border border-neutral-100 dark:border-neutral-700/50">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-lg font-bold text-neutral-900 dark:text-white">{update.title}</h3>
                      <time className="text-xs font-medium text-neutral-500">{new Date(update.publishedAt).toLocaleDateString()}</time>
                    </div>
                    <p className="text-neutral-600 dark:text-neutral-300 text-sm leading-relaxed whitespace-pre-wrap mb-4">
                      {update.summary}
                    </p>
                    {update.progressPercent !== null && (
                      <div className="w-full bg-neutral-100 dark:bg-neutral-900 rounded-full h-2.5 mb-2 overflow-hidden">
                        <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${update.progressPercent}%` }}></div>
                      </div>
                    )}
                  </div>
                ))}
                {project.progressUpdates.length === 0 && (
                  <div className="bg-white dark:bg-neutral-800 rounded-3xl p-8 text-center border border-neutral-100 dark:border-neutral-700/50">
                    <p className="text-neutral-500">No updates have been published yet.</p>
                  </div>
                )}
              </div>
            </section>
          </div>

          <div className="space-y-8">
            {/* Action Requests */}
            <section className="bg-gradient-to-br from-indigo-900 to-blue-900 rounded-3xl p-8 shadow-2xl text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white opacity-5 rounded-full blur-3xl"></div>
              
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 relative z-10">
                <svg className="w-6 h-6 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                Action Required
              </h2>
              
              <div className="space-y-4 relative z-10">
                {project.clientActionRequests.filter((a: any) => a.status === 'OPEN').map((action: any) => (
                  <div key={action.id} className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20">
                    <h3 className="font-bold text-lg mb-2">{action.title}</h3>
                    <p className="text-blue-100 text-sm mb-4 line-clamp-2">{action.instructions}</p>
                    <button className="w-full py-2 bg-white text-blue-900 font-bold rounded-xl hover:bg-blue-50 transition-colors shadow-lg">
                      Review & Action
                    </button>
                  </div>
                ))}
                {project.clientActionRequests.filter((a: any) => a.status === 'OPEN').length === 0 && (
                  <div className="bg-white/5 rounded-2xl p-6 text-center border border-white/10">
                    <div className="text-blue-300 mb-2">
                      <svg className="w-8 h-8 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    </div>
                    <p className="font-medium text-blue-100">You're all caught up!</p>
                  </div>
                )}
              </div>
            </section>
          </div>

        </div>
      )}
    </div>
  )
}
