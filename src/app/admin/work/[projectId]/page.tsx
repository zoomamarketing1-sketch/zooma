import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { getPortfolioProject, updatePortfolioProject, deletePortfolioProject, addPortfolioImage, removePortfolioImage } from "../_actions"
import Link from "next/link"
import { ArrowRight, Save, Trash2, Image as ImageIcon, Upload, CheckCircle2 } from "lucide-react"
import { notFound } from "next/navigation"

export const metadata = { title: "تعديل المشروع | ZOOMA Admin" }

export default async function EditPortfolioProjectPage({
  params
}: {
  params: Promise<{ projectId: string }>
}) {
  await requireAdminContext({ permission: 'portfolio.update' })
  
  const resolvedParams = await params
  const projectId = resolvedParams.projectId
  const project = await getPortfolioProject(projectId)

  if (!project) {
    notFound()
  }

  const categories = [
    'WEBSITE', 'UI_UX', 'BRAND_IDENTITY', 'SOCIAL_MEDIA',
    'MOBILE_APP', 'MARKETING_CAMPAIGN', 'GRAPHIC_DESIGN', 'OTHER'
  ]

  const updateAction = updatePortfolioProject.bind(null, projectId)
  const addImageAction = addPortfolioImage.bind(null, projectId)
  const deleteAction = deletePortfolioProject.bind(null, projectId)

  return (
    <div className="max-w-4xl space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/work"
            className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <ArrowRight className="w-5 h-5" />
          </Link>
          <h2 className="text-xl font-semibold text-slate-100">تعديل المشروع: {project.titleAr}</h2>
        </div>
        <form action={deleteAction}>
          <button
            type="submit"
            className="text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
            onClick={(e) => {
              if (!confirm('هل أنت متأكد من حذف هذا المشروع نهائياً؟')) {
                e.preventDefault()
              }
            }}
          >
            <Trash2 className="w-4 h-4" />
            حذف المشروع
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Project Details */}
        <div className="lg:col-span-2 space-y-6">
          <form action={updateAction} className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
            <h3 className="text-lg font-medium text-slate-200 border-b border-slate-800 pb-4">المعلومات الأساسية</h3>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="titleAr" className="block text-sm font-medium text-slate-300 mb-1">
                  اسم المشروع (بالعربية) *
                </label>
                <input
                  type="text"
                  id="titleAr"
                  name="titleAr"
                  defaultValue={project.titleAr}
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
                  defaultValue={project.titleEn || ''}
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
                  defaultValue={project.slug}
                  required
                  dir="ltr"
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
                  defaultValue={project.category}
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
                  defaultValue={project.shortDescriptionAr}
                  required
                  rows={3}
                  className="w-full bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                />
              </div>

              <div className="flex items-center gap-3 bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                <input
                  type="checkbox"
                  id="published"
                  name="published"
                  value="true"
                  defaultChecked={project.published}
                  className="w-5 h-5 rounded border-slate-600 text-purple-600 focus:ring-purple-500 focus:ring-offset-slate-900 bg-slate-700"
                />
                <label htmlFor="published" className="text-sm font-medium text-slate-200">
                  نشر المشروع (مرئي للعامة)
                </label>
              </div>

            </div>

            <div className="flex justify-end pt-4">
              <button
                type="submit"
                className="bg-purple-600 hover:bg-purple-700 text-white flex items-center gap-2 text-sm font-medium px-6 py-2.5 rounded-lg transition-colors"
              >
                <Save className="w-4 h-4" />
                حفظ التعديلات
              </button>
            </div>
          </form>
        </div>

        {/* Media / Images */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="text-lg font-medium text-slate-200 border-b border-slate-800 pb-4 mb-4 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-slate-400" />
              الصور والوسائط
            </h3>
            
            <div className="space-y-4">
              {project.images.length === 0 ? (
                <div className="text-center py-6 text-sm text-slate-500 border border-dashed border-slate-700 rounded-lg">
                  لا يوجد صور مرفوعة.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {project.images.map(img => (
                    <div key={img.id} className="relative group rounded-lg overflow-hidden border border-slate-700 bg-slate-800 aspect-square">
                      <img
                        src={`/api/files/${img.storageKey}`}
                        alt={img.altTextAr}
                        className="w-full h-full object-cover"
                      />
                      {project.coverImageId === img.id && (
                        <div className="absolute top-2 right-2 bg-green-500 text-white p-1 rounded-full shadow" title="صورة الغلاف">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <form action={removePortfolioImage.bind(null, img.id)}>
                          <button type="submit" className="text-red-400 hover:text-red-300 bg-red-500/20 p-2 rounded-full">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </form>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 border-t border-slate-800 pt-6">
              <h4 className="text-sm font-medium text-slate-300 mb-3 flex items-center gap-2">
                <Upload className="w-4 h-4" />
                إضافة صورة جديدة
              </h4>
              <form action={addImageAction} className="space-y-3">
                <input
                  type="text"
                  name="storageKey"
                  placeholder="مفتاح الصورة (Storage Key)"
                  required
                  className="w-full bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <input
                  type="text"
                  name="altTextAr"
                  placeholder="النص البديل (عربي)"
                  required
                  className="w-full bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <input
                  type="hidden"
                  name="mimeType"
                  value="image/jpeg"
                />
                <input
                  type="hidden"
                  name="sizeBytes"
                  value="1024"
                />
                <div className="flex items-center gap-2 mb-3">
                  <input type="checkbox" name="isCover" id="isCover" value="true" className="rounded border-slate-600 bg-slate-700 text-purple-600 focus:ring-purple-500" />
                  <label htmlFor="isCover" className="text-xs text-slate-300">تعيين كصورة الغلاف</label>
                </div>
                <button
                  type="submit"
                  className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-medium px-4 py-2 rounded-lg transition-colors"
                >
                  رفع وإضافة
                </button>
              </form>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
