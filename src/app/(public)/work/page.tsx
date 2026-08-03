import Image from "next/image"
import Link from "next/link"
import { Palette, Globe, LayoutGrid, ArrowUpLeft } from "lucide-react"
import { prisma } from "@/lib/db/prisma"

export const dynamic = 'force-dynamic'

export const metadata = {
  title: "أعمالنا | ZOOMA",
  description: "اطلع على نماذج مواقع وتصاميم عملائنا المنفذة بواسطة زوما.",
}

const CategoryMap: Record<string, string> = {
  WEBSITE: "مواقع إلكترونية",
  UI_UX: "واجهة وتجربة المستخدم",
  BRAND_IDENTITY: "هوية بصرية",
  SOCIAL_MEDIA: "سوشيال ميديا",
  MOBILE_APP: "تطبيقات جوال",
  MARKETING_CAMPAIGN: "حملات تسويقية",
  GRAPHIC_DESIGN: "تصميم جرافيك",
  OTHER: "أخرى"
}

export default async function WorkPage() {
  const projects = await prisma.portfolioProject.findMany({
    where: { published: true, archivedAt: null },
    orderBy: { displayOrder: 'asc' },
    include: { coverImage: true }
  });

  return (
    <div className="bg-page min-h-screen">
      {/* Hero */}
      <div className="border-b border-border-subtle bg-surface">
        <div className="container mx-auto px-4 max-w-6xl py-16 lg:py-20 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand/10 text-brand text-sm font-medium mb-6">
            <Palette className="w-4 h-4" />
            أعمالنا
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold text-primary mb-4">
            تصاميم ومواقع نفتخر بها
          </h1>
          <p className="text-secondary text-lg max-w-2xl mx-auto">
            نماذج لمواقع وتصاميم نفذناها لمشاريع متنوعة — كل عمل يعكس فهمنا لاحتياجات العميل وهويته البصرية.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-6xl py-16">
        {projects.length === 0 ? (
           <div className="text-center py-20 bg-surface border border-border-subtle rounded-2xl">
             <LayoutGrid className="w-12 h-12 text-slate-300 mx-auto mb-4" />
             <h3 className="text-xl font-bold text-primary mb-2">لا توجد أعمال حالياً</h3>
             <p className="text-secondary">سيتم إضافة أعمالنا قريباً.</p>
           </div>
        ) : (
          <div className="mb-16">
            <div className="flex items-center gap-3 mb-8">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-100 text-blue-600">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-primary">أحدث المشاريع</h2>
                <p className="text-sm text-secondary">تصفح مجموعة من أعمالنا المميزة</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <Link href={`/work/${project.slug}`} key={project.id} className="group bg-surface border border-border-subtle rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col">
                  <div className="relative h-56 overflow-hidden bg-slate-100 shrink-0">
                    {project.coverImage ? (
                      <Image
                        src={project.coverImage.storageKey}
                        alt={project.coverImage.altTextAr || project.titleAr}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400">
                        <Palette className="w-8 h-8 opacity-20" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                  <div className="p-6 flex flex-col flex-grow">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <span className="text-xs font-semibold text-brand uppercase tracking-wide">
                          {CategoryMap[project.category] || project.category}
                        </span>
                        <h3 className="text-xl font-bold text-primary mt-1">{project.titleAr}</h3>
                      </div>
                      <div className="text-slate-300 group-hover:text-brand transition-colors mt-1">
                        <ArrowUpLeft className="h-5 w-5" />
                      </div>
                    </div>
                    {project.serviceTags && project.serviceTags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {project.serviceTags.slice(0, 2).map((tag, i) => (
                          <span key={i} className="inline-block px-2.5 py-1 bg-blue-50 text-blue-700 text-xs rounded-lg font-medium">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="text-secondary text-sm leading-relaxed line-clamp-2 mt-auto">
                      {project.shortDescriptionAr}
                    </p>
                  </div>
                </Link>
              ))}

              {/* CTA Card */}
              <div className="bg-gradient-to-br from-brand to-blue-600 rounded-2xl p-6 flex flex-col justify-between text-white min-h-56">
                <div>
                  <h3 className="text-xl font-bold mb-2">مشروعك القادم؟</h3>
                  <p className="text-white/80 text-sm leading-relaxed">
                    نحن نبني تجارب رقمية مميزة تعكس هوية مشروعك وتجذب عملاءك.
                  </p>
                </div>
                <Link
                  href="/book"
                  className="mt-6 inline-flex items-center justify-center px-4 py-2 bg-white text-brand font-semibold rounded-xl text-sm hover:bg-white/90 transition-colors w-fit"
                >
                  احجز استشارة مجانية
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
