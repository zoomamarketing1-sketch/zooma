import { validateSession } from '@/modules/auth/infrastructure/session'
import { checkWorkspacePolicy } from '@/modules/auth/application/workspace-policy-service'
import { redirect } from 'next/navigation'
import { invalidateSession } from '@/modules/auth/infrastructure/session'
import { ShieldAlert, LogOut, ArrowRight, LayoutDashboard, Briefcase, Users, UserCheck } from 'lucide-react'

export const dynamic = 'force-dynamic'

interface WorkspaceOption {
  name: string
  label: string
  path: string
  icon: any
  description: string
}

export default async function ForbiddenPage() {
  const sessionData = await validateSession()
  const user = sessionData?.user

  const workspaces: WorkspaceOption[] = []
  if (user) {
    const clientPolicy = await checkWorkspacePolicy(user.id, 'CLIENT')
    if (clientPolicy.allowed) {
      workspaces.push({
        name: 'بوابة العملاء',
        label: 'Client Portal',
        path: '/portal',
        icon: UserCheck,
        description: 'الوصول إلى خدماتك وتفاصيل اشتراكك'
      })
    }

    const adminPolicy = await checkWorkspacePolicy(user.id, 'ADMIN')
    if (adminPolicy.allowed) {
      workspaces.push({
        name: 'لوحة تحكم المسؤولين',
        label: 'Admin Dashboard',
        path: '/admin',
        icon: LayoutDashboard,
        description: 'إدارة النظام والتقارير والإعدادات العامة'
      })
    }

    const staffPolicy = await checkWorkspacePolicy(user.id, 'STAFF')
    if (staffPolicy.allowed) {
      workspaces.push({
        name: 'بوابة الموظفين',
        label: 'Staff Workspace',
        path: '/staff',
        icon: Briefcase,
        description: 'متابعة المهام اليومية والعمليات الفنية'
      })
    }

    const salesPolicy = await checkWorkspacePolicy(user.id, 'SALES')
    if (salesPolicy.allowed) {
      workspaces.push({
        name: 'بوابة المبيعات',
        label: 'Sales Portal',
        path: '/sales',
        icon: Users,
        description: 'إدارة العملاء المحتملين والمبيعات والعروض'
      })
    }
  }

  async function handleLogout() {
    'use server'
    await invalidateSession()
    redirect('/login')
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 p-4 font-sans selection:bg-rose-500/30 selection:text-rose-200">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(244,63,94,0.08)_0,transparent_60%)] pointer-events-none" />

      <div className="w-full max-w-lg bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 md:p-10 shadow-2xl relative z-10">
        <div className="flex flex-col items-center text-center">
          {/* Animated Warning Emblem */}
          <div className="w-16 h-16 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(244,63,94,0.15)] animate-pulse">
            <ShieldAlert className="w-8 h-8 text-rose-500" />
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-white mb-2">
            403 - وصول غير مصرح به
          </h1>
          
          <p className="text-slate-400 text-sm md:text-base leading-relaxed mb-8 max-w-sm">
            {user ? (
              <>
                مرحباً <span className="text-slate-200 font-semibold">{user.name || user.email}</span>. حسابك الحالي لا يمتلك الصلاحيات الكافية للوصول إلى هذه الصفحة.
              </>
            ) : (
              'عذراً، لا تمتلك الصلاحيات اللازمة للوصول إلى هذه الصفحة. يرجى تسجيل الدخول بحساب مصرح له.'
            )}
          </p>
        </div>

        {/* Dynamic Actions */}
        {user ? (
          <div className="space-y-4 mb-8">
            {workspaces.length > 0 ? (
              <>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 text-right mb-2">
                  المساحات المتاحة لحسابك
                </h2>
                <div className="grid gap-3">
                  {workspaces.map((ws) => {
                    const Icon = ws.icon
                    return (
                      <a
                        key={ws.path}
                        href={ws.path}
                        className="group flex items-center justify-between p-4 bg-slate-900/40 hover:bg-slate-800/50 border border-slate-800/80 hover:border-slate-700/80 rounded-xl transition-all duration-300 ease-out text-right"
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-slate-800 group-hover:bg-rose-500/10 rounded-lg border border-slate-700/50 group-hover:border-rose-500/30 transition-all duration-300">
                            <Icon className="w-5 h-5 text-slate-400 group-hover:text-rose-400" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-slate-200 group-hover:text-white transition-colors duration-200">
                              {ws.name}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {ws.description}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-rose-400 transform group-hover:translate-x-1 transition-all duration-300" />
                      </a>
                    )
                  })}
                </div>
              </>
            ) : (
              <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl text-center text-amber-200 text-xs">
                لا توجد مساحات عمل نشطة مرتبطة بحسابك حالياً. يرجى مراجعة إدارة الدعم الفني.
              </div>
            )}
          </div>
        ) : (
          <div className="mb-8">
            <a
              href="/login"
              className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-rose-600 hover:bg-rose-500 text-white font-medium rounded-xl transition-all duration-200 shadow-lg shadow-rose-600/20"
            >
              <span>تسجيل الدخول</span>
            </a>
          </div>
        )}

        {/* Footer Actions (Logout) */}
        {user && (
          <div className="border-t border-slate-800/60 pt-6 flex items-center justify-center">
            <form action={handleLogout} className="w-full">
              <button
                type="submit"
                className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 rounded-xl transition-all duration-200 text-sm font-medium"
              >
                <LogOut className="w-4 h-4" />
                <span>تسجيل الخروج والتبديل لحساب آخر</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </main>
  )
}
