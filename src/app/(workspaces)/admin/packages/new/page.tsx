import { requireAdminContext } from "@/modules/auth/application/admin-context"

export default async function AdminNewPackagePage() {
  await requireAdminContext({ permission: 'admin.dashboard.read' })

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-white">إضافة باقة جديدة (New Package)</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <p className="text-slate-400">نموذج إنشاء باقة جديدة وحزم الخدمات المرفقة.</p>
      </div>
    </div>
  )
}
