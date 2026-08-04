import * as React from "react"

interface WorkspaceShellProps {
  children: React.ReactNode
  theme?: "admin" | "portal" | "sales" | "staff"
}

export function WorkspaceShell({ children, theme = "portal" }: WorkspaceShellProps) {
  // We can apply specific theme classes to the outer shell if needed based on the theme prop
  let bgClass = "bg-gray-50 dark:bg-zinc-950"
  if (theme === "admin") bgClass = "bg-zinc-100 dark:bg-zinc-950"
  if (theme === "portal") bgClass = "bg-slate-50 dark:bg-slate-950"
  if (theme === "sales") bgClass = "bg-stone-50 dark:bg-stone-950"
  if (theme === "staff") bgClass = "bg-neutral-50 dark:bg-neutral-950"

  return (
    <div dir="rtl" className={`flex min-h-screen w-full flex-col md:flex-row font-cairo ${bgClass}`}>
      {children}
    </div>
  )
}
