"use client"

import * as React from "react"
import { Bell } from "lucide-react"

export function WorkspaceNotificationsTrigger({ unreadCount = 0 }: { unreadCount?: number }) {
  // A simple bell icon with a badge
  return (
    <button type="button" className="relative rounded-full p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 focus:outline-none">
      <span className="sr-only">View notifications</span>
      <Bell className="h-5 w-5" aria-hidden="true" />
      {unreadCount > 0 && (
        <span className="absolute top-1 end-1 flex h-2 w-2 items-center justify-center rounded-full bg-red-600 ring-2 ring-white dark:ring-zinc-900" />
      )}
    </button>
  )
}
