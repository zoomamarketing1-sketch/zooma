"use client"

import * as React from "react"
import { AlertCircle, RotateCcw } from "lucide-react"

export function WorkspaceError({ error, reset }: { error: Error & { digest?: string }, reset: () => void }) {
  React.useEffect(() => {
    // Log the error to an error reporting service
    console.error("Workspace Error:", error)
  }, [error])

  return (
    <div className="flex h-[50vh] w-full flex-col items-center justify-center gap-4 text-center">
      <div className="rounded-full bg-red-100 dark:bg-red-900/30 p-3 text-red-600 dark:text-red-400">
        <AlertCircle className="h-8 w-8" />
      </div>
      <div className="space-y-2">
        <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">حدث خطأ غير متوقع</h2>
        <p className="text-sm text-zinc-500 max-w-[400px]">
          نعتذر، واجهنا مشكلة أثناء تحميل هذه الصفحة. يرجى المحاولة مرة أخرى أو الاتصال بالدعم الفني إذا استمرت المشكلة.
        </p>
      </div>
      <button
        onClick={reset}
        className="mt-4 flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-colors"
      >
        <RotateCcw className="h-4 w-4" />
        إعادة المحاولة
      </button>
    </div>
  )
}
