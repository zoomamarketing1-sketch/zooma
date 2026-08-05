import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { prisma } from "@/lib/db/prisma"
import { notFound } from "next/navigation"
import Link from "next/link"
import { VersionEditor } from "./_components/version-editor"
import { publishVersionAction, archivePackageAction } from "./actions"
import { ArrowRight, Calendar, Archive, Play, Clock, Layers, ShieldCheck } from "lucide-react"

export default async function AdminPackageDetailPage({
  params,
}: {
  params: Promise<{ packageId: string }>
}) {
  const ctx = await requireAdminContext({ permission: 'admin.dashboard.read' })
  const { packageId } = await params

  const pkg = await prisma.servicePackage.findUnique({
    where: { id: packageId },
    include: {
      versions: {
        orderBy: { versionNumber: 'desc' },
        include: {
          PackagePrice: true,
          entitlements: true
        }
      }
    }
  })

  if (!pkg) notFound()

  const draftVersion = pkg.versions.find(v => v.status === 'DRAFT')
  const publishedVersion = pkg.versions.find(v => v.status === 'PUBLISHED')
  const supersededVersions = pkg.versions.filter(v => v.status === 'SUPERSEDED')

  // Publish Server Action Handler
  async function publishHandler(formData: FormData) {
    "use server"
    const versionId = formData.get("versionId") as string
    await publishVersionAction(packageId, versionId, ctx.user.id)
  }

  // Archive Server Action Handler
  async function archiveHandler() {
    "use server"
    await archivePackageAction(packageId, ctx.user.id)
  }

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/packages"
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white transition-all text-slate-400 hover:scale-[1.02]"
          >
            <ArrowRight className="w-5 h-5" />
          </Link>
          <div>
            <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 mb-1">
              {pkg.nameAr}
            </h2>
            <p className="text-sm text-slate-400">{pkg.nameEn} — {pkg.key}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {pkg.status !== 'ARCHIVED' && (
            <form action={archiveHandler}>
              <button
                type="submit"
                className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm font-semibold px-5 py-2.5 rounded-xl border border-red-500/20 transition-all hover:scale-[1.02]"
              >
                <Archive className="w-4 h-4" />
                <span>أرشفة الباقة</span>
              </button>
            </form>
          )}

          <span className={`inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold border ${
            pkg.status === 'ACTIVE'
              ? 'bg-green-500/10 text-green-400 border-green-500/20'
              : pkg.status === 'DRAFT'
              ? 'bg-slate-500/10 text-slate-400 border-slate-500/20'
              : 'bg-red-500/10 text-red-400 border-red-500/20'
          }`}>
            {pkg.status === 'ACTIVE' ? 'نشط' : pkg.status === 'DRAFT' ? 'مسودة' : 'مؤرشف'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Version History & Status */}
        <div className="space-y-6">
          <div className="glass-panel p-6 border border-white/5 rounded-2xl space-y-4">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              <span>إصدارات الباقة</span>
            </h3>

            {/* Draft Section */}
            {draftVersion ? (
              <div className="p-4 bg-white/5 border border-dashed border-white/10 rounded-xl space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-slate-400">مسودة مسجلة</span>
                  <span className="text-xs font-bold text-indigo-400 font-mono">V{draftVersion.versionNumber}</span>
                </div>
                <form action={publishHandler}>
                  <input type="hidden" name="versionId" value={draftVersion.id} />
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-semibold py-2 rounded-lg transition-all shadow-md"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>نشر وإصدار النسخة</span>
                  </button>
                </form>
              </div>
            ) : (
              <div className="p-4 bg-white/5 border border-white/5 rounded-xl text-center text-xs text-slate-500">
                لا توجد مسودات غير منشورة حالياً.
              </div>
            )}

            {/* Published / Active Version */}
            {publishedVersion ? (
              <div className="p-4 bg-green-500/5 border border-green-500/10 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-green-400 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>النسخة المنشورة حالياً</span>
                  </span>
                  <span className="text-xs font-bold text-green-400 font-mono">V{publishedVersion.versionNumber}</span>
                </div>
                <div className="text-[11px] text-slate-400 font-mono">
                  نشرت بواسطة: {publishedVersion.publishedBy || 'N/A'}
                </div>
                <div className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{publishedVersion.publishedAt?.toLocaleDateString('ar-SA')}</span>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-white/5 border border-white/5 rounded-xl text-center text-xs text-slate-500">
                لا توجد نسخة نشطة منشورة.
              </div>
            )}

            {/* Superseded Versions */}
            {supersededVersions.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-white/10">
                <span className="text-xs font-semibold text-slate-400 block mb-2">النسخ السابقة الأقدم</span>
                {supersededVersions.map(v => (
                  <div key={v.id} className="flex justify-between items-center p-2.5 bg-white/5 rounded-lg text-xs font-mono text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span>نسخة V{v.versionNumber}</span>
                    </span>
                    <span>{v.effectiveDate.toLocaleDateString('ar-SA')}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Editor Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-8 border border-white/5 rounded-2xl space-y-6">
            <div>
              <h3 className="font-bold text-white text-lg">تهيئة نسخة الباقة</h3>
              <p className="text-xs text-slate-400 mt-1">
                {draftVersion ? "تعديل مسودة النسخة الحالية المعلقة قبل النشر." : "ابدأ بإنشاء نسخة جديدة كمسودة أولاً."}
              </p>
            </div>

            <VersionEditor packageId={packageId} existingVersion={draftVersion as any} />
          </div>
        </div>
      </div>
    </div>
  )
}
