import * as React from "react"
import { Menu } from "lucide-react"

interface WorkspaceHeaderProps {
  children?: React.ReactNode
  onMenuClick?: () => void
  isMenuOpen?: boolean
  theme?: "admin" | "portal" | "sales" | "staff"
}

export function WorkspaceHeader({ children, onMenuClick, isMenuOpen = false, theme = "portal" }: WorkspaceHeaderProps) {
  let themeClasses = "bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800"
  if (theme === "admin") themeClasses = "bg-zinc-950 dark:bg-zinc-950 border-b border-zinc-800 text-zinc-100"

  return (
    <header className={`flex h-16 items-center px-4 md:px-6 flex-shrink-0 ${themeClasses}`}>
      <button 
        type="button" 
        onClick={onMenuClick}
        className="md:hidden p-2 -ms-2 me-2 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-inherit"
        aria-label="Open menu"
        aria-expanded={isMenuOpen}
        aria-controls="workspace-mobile-drawer"
      >
        <Menu className="h-5 w-5" />
      </button>
      <div className="flex flex-1 items-center justify-between">
        {children}
      </div>
    </header>
  )
}
