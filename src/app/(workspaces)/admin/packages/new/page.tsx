import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { PackageService } from "@/modules/billing/application/package-service"
import { redirect } from "next/navigation"
import Link from "next/link"
import { ArrowRight, Save, Package } from "lucide-react"

export default async function AdminNewPackagePage() {
  const ctx = await requireAdminContext({ permission: 'admin.dashboard.read' })

  async function handleCreatePackage(formData: FormData) {
    "use server"
    const code = formData.get("code") as string
    const nameAr = formData.get("nameAr") as string
    const nameEn = formData.get("nameEn") as string
    const descriptionAr = formData.get("descriptionAr") as string
    const descriptionEn = formData.get("descriptionEn") as string
    const visibility = formData.get("visibility") as 'PUBLIC' | 'INTERNAL'
    const clientSelectable = formData.get("clientSelectable") === "true"

    if (!code || !nameAr || !nameEn) {
      throw new Error("Required fields missing")
    }

    await PackageService.createPackage({
      code,
      nameAr,
      nameEn,
      descriptionAr,
      descriptionEn,
      visibility,
      clientSelectable
    })

    redirect("/admin/packages")
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in-up">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/packages"
          className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white transition-all text-slate-400 hover:scale-[1.02]"
        >
          <ArrowRight className="w-5 h-5" />
        </Link>
        <div>
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 mb-1">
            إنشاء باقة جديدة
          </h2>
          <p className="text-sm text-slate-400">تحديد المعايير الأساسية لحزمة الخدمات التجارية.</p>
        </div>
      </div>

      <form action={handleCreatePackage} className="glass-panel rounded-2xl p-8 border border-white/5 space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-white/10">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base">معلومات الباقة العامة</h3>
            <p className="text-xs text-slate-400">ستظهر هذه المعلومات للعملاء وفي الفواتير.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 block">
              رمز الباقة الفريد (Code / Key) <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              name="code"
              required
              placeholder="e.g. BASIC_JOD"
              className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 placeholder-slate-600 transition-all font-mono"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 block">
              الرؤية (Visibility)
            </label>
            <select
              name="visibility"
              defaultValue="PUBLIC"
              className="w-full bg-slate-900 border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
            >
              <option value="PUBLIC">عام (خيار اختيار العميل)</option>
              <option value="INTERNAL">داخلي (مخصص للمبيعات فقط)</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 block">
              الاسم بالعربية <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              name="nameAr"
              required
              placeholder="الباقة الأساسية"
              className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 placeholder-slate-600 transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 block">
              الاسم بالإنجليزية <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              name="nameEn"
              required
              placeholder="Basic Plan"
              className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 placeholder-slate-600 transition-all"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-xs font-semibold text-slate-300 block">
              الوصف بالعربية
            </label>
            <textarea
              name="descriptionAr"
              placeholder="وصف الباقة والميزات الأساسية للعملاء باللغة العربية..."
              rows={3}
              className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 placeholder-slate-600 transition-all"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-xs font-semibold text-slate-300 block">
              الوصف بالإنجليزية
            </label>
            <textarea
              name="descriptionEn"
              placeholder="Description of the package and major deliverables in English..."
              rows={3}
              className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 placeholder-slate-600 transition-all"
            />
          </div>

          <div className="flex items-center gap-3 md:col-span-2 py-2">
            <input
              type="checkbox"
              name="clientSelectable"
              value="true"
              id="clientSelectable"
              className="w-4 h-4 rounded border-white/10 bg-white/5 text-indigo-600 focus:ring-indigo-500/50"
            />
            <label htmlFor="clientSelectable" className="text-xs font-semibold text-slate-300 select-none cursor-pointer">
              السماح للعميل باختيار الباقة وتفعيلها مباشرة من لوحة التحكم (Client Portal)
            </label>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-6 border-t border-white/10">
          <Link
            href="/admin/packages"
            className="bg-white/5 hover:bg-white/10 text-slate-300 text-sm font-semibold px-6 py-3 rounded-xl transition-all border border-white/5"
          >
            إلغاء
          </Link>
          <button
            type="submit"
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-sm font-semibold px-6 py-3 rounded-xl transition-all shadow-lg shadow-indigo-500/20 hover:scale-[1.02]"
          >
            <Save className="w-4 h-4" />
            <span>حفظ الباقة</span>
          </button>
        </div>
      </form>
    </div>
  )
}
