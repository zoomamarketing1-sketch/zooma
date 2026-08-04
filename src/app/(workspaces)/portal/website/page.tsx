import { requireClientPortalContext } from "@/modules/auth/application/portal-context"
import { prisma } from "@/lib/db/prisma"
import { Globe, ExternalLink, Activity, Edit3 } from "lucide-react"
import Link from "next/link"

export default async function WebsitePage() {
  const { tenant } = await requireClientPortalContext()

  const websites = await prisma.website.findMany({
    where: { tenantId: tenant.id },
    include: {
      deployments: {
        orderBy: { createdAt: 'desc' },
        take: 5
      }
    }
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-neutral-900">الموقع الإلكتروني</h1>
        <Link 
          href="/portal/service-requests" 
          className="bg-purple-600 text-white px-4 py-2 rounded-md font-medium text-sm hover:bg-purple-700 transition-colors flex items-center gap-2"
        >
          <Edit3 className="w-4 h-4" />
          طلب تعديل
        </Link>
      </div>

      {websites.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center shadow-sm">
          <Globe className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
          <div className="text-neutral-500 mb-2 font-medium">لا توجد مواقع إلكترونية مرتبطة بحسابك حالياً.</div>
          <div className="text-sm text-neutral-400">سيظهر الموقع هنا بمجرد ربط النطاق وبدء النشر.</div>
        </div>
      ) : (
        <div className="space-y-6">
          {websites.map(website => (
            <div key={website.id} className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-sm">
              <div className="px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-100 bg-neutral-50">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
                    <Globe className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-neutral-900 dir-ltr text-right">
                      {website.domain || 'لم يتم تحديد النطاق'}
                    </h2>
                    <div className="text-sm text-neutral-500 mt-1 flex items-center gap-2">
                      <span className="flex items-center gap-1">
                        <span className={`w-2 h-2 rounded-full ${website.status === 'PUBLISHED' ? 'bg-green-500' : 'bg-amber-500'}`}></span>
                        {website.status === 'PUBLISHED' ? 'منشور' : 'قيد الإعداد'}
                      </span>
                    </div>
                  </div>
                </div>

                {website.domain && website.status === 'PUBLISHED' && (
                  <a 
                    href={`https://${website.domain}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 text-sm font-medium bg-indigo-50 px-3 py-1.5 rounded-md"
                  >
                    زيارة الموقع
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>

              <div className="p-6">
                <h3 className="text-base font-semibold text-neutral-900 mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-neutral-400" />
                  سجل التحديثات
                </h3>

                {website.deployments.length === 0 ? (
                  <p className="text-sm text-neutral-500">لا توجد تحديثات سابقة.</p>
                ) : (
                  <div className="space-y-4">
                    {website.deployments.map(deployment => (
                      <div key={deployment.id} className="flex justify-between items-center py-3 border-b border-neutral-100 last:border-0 last:pb-0">
                        <div>
                          <div className="text-sm font-medium text-neutral-900">
                            {deployment.status === 'SUCCESS' ? 'نشر ناجح' : deployment.status === 'FAILED' ? 'فشل النشر' : 'تحديث'}
                          </div>
                          <div className="text-xs text-neutral-500 mt-1">
                            {new Date(deployment.createdAt).toLocaleDateString('ar-SA')} - {new Date(deployment.createdAt).toLocaleTimeString('ar-SA')}
                          </div>
                        </div>
                        {deployment.url && (
                          <a 
                            href={deployment.url} 
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 hover:underline"
                          >
                            عرض النسخة
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
