import * as React from "react"
import { Loader2 } from "lucide-react"

export function WorkspaceLoading() {
  return (
    <div className="flex h-[50vh] w-full flex-col items-center justify-center gap-4 text-zinc-500">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <p className="text-sm font-medium animate-pulse">جاري التحميل...</p>
    </div>
  )
}
