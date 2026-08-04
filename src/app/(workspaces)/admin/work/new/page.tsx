import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { createPortfolioProject } from "../_actions"
import Link from "next/link"
import { ArrowRight, Save } from "lucide-react"

export const metadata = { title: "مشروع جديد | ZOOMA Admin" }

export default async function NewPortfolioProjectPage() {
  await requireAdminContext({ permission: 'portfolio.create' })

  const categories = [
    'WEBSITE', 'UI_UX', 'BRAND_IDENTITY', 'SOCIAL_MEDIA',
    'MOBILE_APP', 'MARKETING_CAMPAIGN', 'GRAPHIC_DESIGN', 'OTHER'
  ]

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/work"
          className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
        >
          <ArrowRight className="w-5 h-5" />
        </Link>
        <h2 className="text-xl font-semibold text-slate-100">إضافة مشروع جديد</h2>
      </div>

      <form action={createPortfolioProject} className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
        
        <div className="space-y-4">
          <div>
            <label htmlFor="titleAr" className="block text-sm font-medium text-slate-300 mb-1">
              اسم المشروع (بالعربية) *
            </label>
            <input
              type="text"
              id="titleAr"
              name="titleAr"
              required
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <label htmlFor="titleEn" className="block text-sm font-medium text-slate-300 mb-1">
              اسم المشروع (بالإنجليزية)
            </label>
            <input
              type="text"
              id="titleEn"
              name="titleEn"
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <label htmlFor="slug" className="block text-sm font-medium text-slate-300 mb-1">
              الرابط (Slug) *
            </label>
            <input
              type="text"
              id="slug"
              name="slug"
              required
              dir="ltr"
              placeholder="e.g. my-awesome-project"
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <label htmlFor="category" className="block text-sm font-medium text-slate-300 mb-1">
              التصنيف *
            </label>
            <select
              id="category"
              name="category"
              required
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="">اختر التصنيف...</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="shortDescriptionAr" className="block text-sm font-medium text-slate-300 mb-1">
              وصف قصير (بالعربية) *
            </label>
            <textarea
              id="shortDescriptionAr"
              name="shortDescriptionAr"
              required
              rows={3}
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-800 pt-6">
          <button
            type="submit"
            className="bg-purple-600 hover:bg-purple-700 text-white flex items-center gap-2 text-sm font-medium px-6 py-2.5 rounded-lg transition-colors"
          >
            <Save className="w-4 h-4" />
            حفظ والمتابعة
          </button>
        </div>

      </form>
    </div>
  )
}
