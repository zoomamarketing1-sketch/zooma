"use client"

import * as React from "react"
import { LogOut, User } from "lucide-react"
import Link from "next/link"

interface UserInfo {
  name: string | null
  email: string
  avatarUrl?: string | null
}

export function WorkspaceUserMenu({ user }: { user: UserInfo }) {
  const [isOpen, setIsOpen] = React.useState(false)

  // Use a simple dropdown for now to avoid needing missing shadcn dependencies
  return (
    <div className="relative">
      <button 
        type="button" 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-full p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 focus:outline-none"
      >
        <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold overflow-hidden">
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.name || user.email} className="h-full w-full object-cover" />
          ) : (
            <span>{(user.name?.[0] || user.email[0]).toUpperCase()}</span>
          )}
        </div>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute end-0 z-50 mt-2 w-48 rounded-md shadow-lg bg-white dark:bg-zinc-900 ring-1 ring-black/5 dark:ring-white/10 py-1 font-cairo">
            <div className="px-4 py-2 border-b border-zinc-100 dark:border-zinc-800">
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">{user.name || 'مستخدم'}</p>
              <p className="text-xs text-zinc-500 truncate">{user.email}</p>
            </div>
            <div className="py-1">
              <Link href="/portal/profile" className="flex items-center px-4 py-2 text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <User className="h-4 w-4 ms-2" />
                الملف الشخصي
              </Link>
            </div>
            <div className="border-t border-zinc-100 dark:border-zinc-800 py-1">
              <form action="/api/auth/logout" method="POST">
                <button type="submit" className="flex w-full items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 text-start">
                  <LogOut className="h-4 w-4 ms-2" />
                  تسجيل الخروج
                </button>
              </form>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
