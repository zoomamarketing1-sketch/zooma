
// Phase 1 Placeholder Route
export const metadata = {
  title: "العملاء المحتملين | ZOOMA",
  description: "العملاء المحتملين page placeholder for Phase 1.",
};

export default function Page() {
  return (
    <div className="flex flex-col gap-4 p-8">
      <h1 className="text-2xl font-bold text-gray-900">العملاء المحتملين</h1>
      <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-md">
        <p className="font-semibold">تنبيه: مرحلة التأسيس 1</p>
        <p>هذه الصفحة هي نموذج مبدئي (Placeholder). وظائف الأعمال الحقيقية سيتم تنفيذها في المراحل اللاحقة.</p>
      </div>
      <p className="text-gray-600">المسار الحالي: <code>/admin/crm/leads</code></p>
    </div>
  );
}
