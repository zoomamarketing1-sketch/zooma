import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ExternalLink, Calendar, User, Tag, Palette } from "lucide-react"
import { prisma } from "@/lib/db/prisma"
import { Button } from "@/components/ui/button"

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

interface PageProps {
  params: Promise<{
    slug: string
  }>
}

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const project = await prisma.portfolioProject.findUnique({
    where: { slug, published: true, archivedAt: null }
  });
  
  if (!project) return { title: "غير موجود | ZOOMA" };

  return {
    title: `${project.seoTitleAr || project.titleAr} | أعمالنا`,
    description: project.seoDescriptionAr || project.shortDescriptionAr,
  }
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const project = await prisma.portfolioProject.findUnique({
    where: { slug, published: true, archivedAt: null },
    include: {
      coverImage: true,
      images: {
        orderBy: { displayOrder: 'asc' }
      }
    }
  });

  if (!project) {
    notFound();
  }

  // Validate external URL
  let safeExternalUrl = null;
  if (project.externalUrl) {
    try {
      const url = new URL(project.externalUrl);
      if (url.protocol === 'https:') {
        safeExternalUrl = url.href;
      }
    } catch (e) {
      // invalid URL
    }
  }

  return (
    <div className="bg-page min-h-screen pb-20">
      {/* Header / Hero */}
      <div className="bg-surface border-b border-border-subtle pt-8 pb-16">
        <div className="container mx-auto px-4 max-w-5xl">
          <Link href="/work" className="inline-flex items-center gap-2 text-secondary hover:text-primary transition-colors text-sm font-medium mb-8">
            <ArrowRight className="w-4 h-4" />
            العودة للأعمال
          </Link>
          
          <div className="flex flex-col md:flex-row gap-8 items-start justify-between">
            <div className="max-w-2xl">
              <div className="inline-block px-3 py-1 bg-brand/10 text-brand text-xs font-semibold rounded-full mb-4">
                {CategoryMap[project.category] || project.category}
              </div>
              <h1 className="text-4xl lg:text-5xl font-bold text-primary mb-6">
                {project.titleAr}
              </h1>
              <p className="text-secondary text-lg leading-relaxed">
                {project.shortDescriptionAr}
              </p>
            </div>
            {safeExternalUrl && (
              <Button asChild size="lg" className="shrink-0">
                <a href={safeExternalUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2">
                  زيارة المشروع
                  <ExternalLink className="w-4 h-4" />
                </a>
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-5xl -mt-8">
        <div className="bg-white rounded-2xl shadow-sm border border-border-subtle p-6 md:p-8 mb-12 flex flex-wrap gap-8 items-center justify-between text-sm">
          {project.clientName && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
                <User className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-slate-400 font-medium mb-0.5">العميل</span>
                <span className="font-semibold text-primary">{project.clientName}</span>
              </div>
            </div>
          )}
          {project.projectYear && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-slate-400 font-medium mb-0.5">السنة</span>
                <span className="font-semibold text-primary">{project.projectYear}</span>
              </div>
            </div>
          )}
          {project.serviceTags && project.serviceTags.length > 0 && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
                <Tag className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-slate-400 font-medium mb-0.5">الخدمات</span>
                <span className="font-semibold text-primary">{project.serviceTags.join('، ')}</span>
              </div>
            </div>
          )}
        </div>

        {/* Cover Image */}
        {project.coverImage && (
          <div className="relative w-full aspect-video rounded-3xl overflow-hidden shadow-md mb-16 bg-slate-100">
            <Image
              src={project.coverImage.storageKey}
              alt={project.coverImage.altTextAr || project.titleAr}
              fill
              className="object-cover"
              priority
            />
          </div>
        )}

        {/* Full Description */}
        {project.fullDescriptionAr && (
          <div className="max-w-3xl mx-auto mb-16">
            <h2 className="text-2xl font-bold text-primary mb-6">نظرة عامة</h2>
            <div className="prose prose-slate prose-lg max-w-none text-secondary leading-relaxed whitespace-pre-line">
              {project.fullDescriptionAr}
            </div>
          </div>
        )}

        {/* Gallery Images */}
        {project.images && project.images.length > 0 && (
          <div className="mb-16">
            <h2 className="text-2xl font-bold text-primary mb-8 text-center">معرض الصور</h2>
            <div className="grid gap-8">
              {project.images.map((img) => (
                <div key={img.id} className="relative w-full rounded-2xl overflow-hidden bg-slate-50 shadow-sm border border-border-subtle group">
                  <div className="relative w-full aspect-[4/3] md:aspect-video lg:aspect-[16/9]">
                    <Image
                      src={img.storageKey}
                      alt={img.altTextAr || "صورة من المشروع"}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 1024px"
                    />
                  </div>
                  {img.captionAr && (
                    <div className="absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur-md text-white p-4 text-center text-sm font-medium translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                      {img.captionAr}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Next/Prev could go here, or simple CTA */}
        <div className="text-center bg-brand/5 rounded-3xl p-10 border border-brand/10">
          <h2 className="text-2xl font-bold text-primary mb-4">هل أعجبك هذا العمل؟</h2>
          <p className="text-secondary mb-8 max-w-md mx-auto">
            دعنا نناقش كيف يمكننا تحقيق نتائج مشابهة أو أفضل لمشروعك القادم.
          </p>
          <Button asChild size="lg">
            <Link href="/book">ابدأ مشروعك معنا</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
