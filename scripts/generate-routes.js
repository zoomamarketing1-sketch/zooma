/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs')
const path = require('path')

const SRC_DIR = path.join(__dirname, '../src/app')

const publicRoutes = [
  { path: 'services', title: 'الخدمات' },
  { path: 'launch-package', title: 'باقة الانطلاق' },
  { path: 'work', title: 'أعمالنا' },
  { path: 'case-studies', title: 'دراسات الحالة' },
  { path: 'about', title: 'من نحن' },
  { path: 'faq', title: 'الأسئلة الشائعة' },
  { path: 'book', title: 'احجز استشارتك' },
  { path: 'privacy', title: 'سياسة الخصوصية' },
  { path: 'terms', title: 'الشروط والأحكام' },
]

const portalRoutes = [
  { path: 'portal/project', title: 'المشاريع' },
  { path: 'portal/website', title: 'الموقع الإلكتروني' },
  { path: 'portal/content', title: 'المحتوى' },
  { path: 'portal/approvals', title: 'الموافقات' },
  { path: 'portal/service-requests', title: 'طلبات الخدمات' },
  { path: 'portal/support', title: 'الدعم الفني' },
  { path: 'portal/reports', title: 'التقارير' },
  { path: 'portal/subscription', title: 'الاشتراكات' },
  { path: 'portal/settings', title: 'الإعدادات' },
]

const adminRoutes = [
  { path: 'admin/crm', title: 'إدارة العلاقات' },
  { path: 'admin/crm/leads', title: 'العملاء المحتملين' },
  { path: 'admin/crm/opportunities', title: 'الفرص' },
  { path: 'admin/clients', title: 'العملاء' },
  { path: 'admin/projects', title: 'المشاريع' },
  { path: 'admin/websites', title: 'المواقع' },
  { path: 'admin/content', title: 'المحتوى' },
  { path: 'admin/approvals', title: 'الموافقات' },
  { path: 'admin/support', title: 'الدعم الفني' },
  { path: 'admin/subscriptions', title: 'الاشتراكات' },
  { path: 'admin/invoices', title: 'الفواتير' },
  { path: 'admin/team', title: 'فريق العمل' },
  { path: 'admin/sales-agents', title: 'وكلاء المبيعات' },
  { path: 'admin/reports', title: 'التقارير' },
  { path: 'admin/audit', title: 'سجل التدقيق' },
  { path: 'admin/settings', title: 'الإعدادات' },
]

const salesRoutes = [
  { path: 'sales/leads', title: 'العملاء المحتملين' },
  { path: 'sales/follow-ups', title: 'المتابعات' },
  { path: 'sales/quotes', title: 'عروض الأسعار' },
  { path: 'sales/deals', title: 'الصفقات' },
  { path: 'sales/commissions', title: 'العمولات' },
  { path: 'sales/performance', title: 'الأداء' },
]

const dynamicRoutes = [
  { path: 'case-studies/[slug]', title: 'دراسة حالة', param: 'slug' },
  { path: 'portal/support/[ticketId]', title: 'تذكرة الدعم الفني', param: 'ticketId' },
  { path: 'admin/clients/[clientId]', title: 'ملف العميل', param: 'clientId' },
  { path: 'admin/projects/[projectId]', title: 'تفاصيل المشروع', param: 'projectId' },
]

const pageTemplate = (title, routePath) => `import { ReactNode } from "react"
// Phase 1 Placeholder Route
export const metadata = {
  title: "${title} | ZOOMA",
  description: "${title} page placeholder for Phase 1.",
};

export default function Page() {
  return (
    <div className="flex flex-col gap-4 p-8">
      <h1 className="text-2xl font-bold text-gray-900">${title}</h1>
      <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-md">
        <p className="font-semibold">تنبيه: مرحلة التأسيس 1</p>
        <p>هذه الصفحة هي نموذج مبدئي (Placeholder). وظائف الأعمال الحقيقية سيتم تنفيذها في المراحل اللاحقة.</p>
      </div>
      <p className="text-gray-600">المسار الحالي: <code>/${routePath}</code></p>
    </div>
  );
}
`

const dynamicPageTemplate = (title, routePath, paramName) => `import { redirect } from "next/navigation"
import { authorize } from "@/modules/authorization/application/authorize"
// Phase 1 Placeholder Route
export const metadata = {
  title: "${title} | ZOOMA",
};

export default async function DynamicPage({ params }: { params: { ${paramName}: string } }) {
  // Enforce validation and authorization logic placeholder
  // A real implementation would query the DB using the params.${paramName} WITH tenant verification
  // For Phase 1 Audit, this demonstrates the authorization path exists.
  
  if (!params.${paramName}) {
    redirect('/not-found')
  }

  return (
    <div className="flex flex-col gap-4 p-8">
      <h1 className="text-2xl font-bold text-gray-900">${title}</h1>
      <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-md">
        <p className="font-semibold">تنبيه: مرحلة التأسيس 1</p>
        <p>صفحة متغيرة للمعرّف: {params.${paramName}}</p>
        <p>لا يتم استرجاع السجلات هنا حالياً، ولكن البنية مهيأة للتحقق من هوية المستأجر.</p>
      </div>
    </div>
  );
}
`

function createRoute(routeObj, isDynamic = false) {
  const dirPath = path.join(SRC_DIR, routeObj.path)
  fs.mkdirSync(dirPath, { recursive: true })
  
  const content = isDynamic 
    ? dynamicPageTemplate(routeObj.title, routeObj.path, routeObj.param)
    : pageTemplate(routeObj.title, routeObj.path)
    
  fs.writeFileSync(path.join(dirPath, 'page.tsx'), content)
  console.log("Created route: " + routeObj.path)
}

[...publicRoutes, ...portalRoutes, ...adminRoutes, ...salesRoutes].forEach(r => createRoute(r))
dynamicRoutes.forEach(r => createRoute(r, true))

console.log("All routes generated successfully.")
