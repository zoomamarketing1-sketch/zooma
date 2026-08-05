import * as React from "react"

interface WorkspaceShellProps {
  children: React.ReactNode
  theme?: "admin" | "portal" | "sales" | "staff"
}

export function WorkspaceShell({ children, theme = "portal" }: WorkspaceShellProps) {
  // Enhanced modern backgrounds with subtle gradients and glassmorphism preparation
  let bgClass = "bg-slate-50 dark:bg-slate-950"
  
  if (theme === "admin") {
    bgClass = "bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-900/20 via-zinc-950 to-black dark:from-indigo-900/20 dark:via-zinc-950 dark:to-black text-white"
  } else if (theme === "portal") {
    bgClass = "bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-50 via-slate-50 to-slate-100 dark:from-blue-900/20 dark:via-slate-950 dark:to-black"
  } else if (theme === "sales") {
    bgClass = "bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-emerald-50 via-stone-50 to-stone-100 dark:from-emerald-900/20 dark:via-stone-950 dark:to-black"
  } else if (theme === "staff") {
    bgClass = "bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-50 via-neutral-50 to-neutral-100 dark:from-purple-900/20 dark:via-neutral-950 dark:to-black"
  }

  return (
    <div dir="rtl" className={`flex min-h-screen w-full flex-col md:flex-row font-arabic transition-colors duration-500 ${bgClass}`}>
      {children}
    </div>
  )
}
