"use client"

export default function Error({ error: _error, reset }: { error: Error & { digest?: string }, reset: () => void }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-gray-900">
      <h1 className="text-4xl font-bold text-red-600 mb-4">حدث خطأ غير متوقع</h1>
      <p className="text-lg mb-4">نأسف لذلك، يرجى المحاولة مرة أخرى لاحقاً.</p>
      <button onClick={() => reset()} className="px-4 py-2 bg-blue-600 text-white rounded">
        إعادة المحاولة
      </button>
    </div>
  )
}
