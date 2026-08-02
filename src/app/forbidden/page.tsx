export default function ForbiddenPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-gray-900">
      <h1 className="text-4xl font-bold text-red-600 mb-4">403 - وصول مرفوض</h1>
      <p className="text-lg">ليس لديك الصلاحيات اللازمة للوصول إلى هذه الصفحة.</p>
    </div>
  )
}
