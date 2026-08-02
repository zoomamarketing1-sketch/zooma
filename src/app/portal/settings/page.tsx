import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"
import { User, Shield, Building2, Users, Settings2 } from "lucide-react"

export default async function SettingsPage() {
  const { tenant, user, isOwner } = await requireClientPortalContext()

  const teamMembers = await prisma.membership.findMany({
    where: { tenantId: tenant.id },
    include: {
      user: true,
      roles: {
        include: { role: true }
      }
    },
    orderBy: { createdAt: 'asc' }
  })

  // To check if user has MFA enrolled (placeholder logic for Phase 3A)
  // We look for MFA credentials if they exist in schema. Currently phase 1 just established MFA tables.
  const mfaCredentials = await prisma.mfaCredential.findMany({
    where: { userId: user.id }
  })
  const hasMfa = mfaCredentials.length > 0

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-neutral-900">الإعدادات</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Column: Personal Profile & Security */}
        <div className="md:col-span-1 space-y-6">
          
          <section className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-neutral-100 bg-neutral-50 flex items-center gap-2">
              <User className="w-5 h-5 text-neutral-500" />
              <h2 className="text-lg font-bold text-neutral-900">الملف الشخصي</h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-500 mb-1">الاسم الكامل</label>
                  <div className="text-sm font-semibold text-neutral-900">{user.name}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-500 mb-1">البريد الإلكتروني</label>
                  <div className="text-sm font-semibold text-neutral-900">{user.email}</div>
                </div>
                <div className="pt-2">
                  <button className="text-sm text-purple-600 font-medium hover:underline">
                    تعديل البيانات
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-neutral-100 bg-neutral-50 flex items-center gap-2">
              <Shield className="w-5 h-5 text-neutral-500" />
              <h2 className="text-lg font-bold text-neutral-900">الأمان</h2>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-neutral-900">المصادقة الثنائية (MFA)</span>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${hasMfa ? 'bg-green-100 text-green-700' : 'bg-neutral-100 text-neutral-600'}`}>
                  {hasMfa ? 'مفعل' : 'غير مفعل'}
                </span>
              </div>
              <p className="text-xs text-neutral-500 mb-4">
                لحماية حسابك، يوصى بتفعيل المصادقة الثنائية.
              </p>
              <button className="w-full bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-50 py-2 rounded-md text-sm font-medium transition-colors">
                {hasMfa ? 'إدارة المصادقة الثنائية' : 'تفعيل المصادقة الثنائية'}
              </button>
            </div>
          </section>

        </div>

        {/* Right Column: Tenant Details & Team */}
        <div className="md:col-span-2 space-y-6">

          <section className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-neutral-100 bg-neutral-50 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-neutral-500" />
              <h2 className="text-lg font-bold text-neutral-900">بيانات الحساب (الشركة)</h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-medium text-neutral-500 mb-1">اسم الشركة / الحساب</label>
                  <div className="text-sm font-semibold text-neutral-900">{tenant.name}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-500 mb-1">رقم الحساب التعريفي</label>
                  <div className="text-sm font-mono text-neutral-900">{tenant.id}</div>
                </div>
              </div>
              {isOwner && (
                <div className="mt-6 pt-4 border-t border-neutral-100">
                  <button className="flex items-center gap-2 text-sm text-purple-600 font-medium hover:underline">
                    <Settings2 className="w-4 h-4" />
                    إعدادات الشركة المتقدمة
                  </button>
                </div>
              )}
            </div>
          </section>

          <section className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-neutral-100 bg-neutral-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-neutral-500" />
                <h2 className="text-lg font-bold text-neutral-900">أعضاء الفريق</h2>
              </div>
              {isOwner && (
                <button className="text-sm bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded-md font-medium transition-colors">
                  دعوة عضو
                </button>
              )}
            </div>
            
            <div className="divide-y divide-neutral-100">
              {teamMembers.map(member => {
                const roles = member.roles.map(r => r.role.name).join('، ')
                
                return (
                  <div key={member.id} className="p-4 sm:px-6 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-semibold text-sm text-neutral-900">{member.user.name}</div>
                      <div className="text-xs text-neutral-500 mt-1">{member.user.email}</div>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className="text-xs font-medium bg-neutral-100 text-neutral-700 px-2.5 py-1 rounded-md">
                        {roles || 'عضو'}
                      </span>
                      {isOwner && member.userId !== user.id && (
                        <button className="text-xs text-red-600 font-medium hover:underline">إزالة</button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

        </div>
      </div>
    </div>
  )
}
