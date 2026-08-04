import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

interface NavItem {
  title: string
  href: string
  icon?: React.ReactNode
  isActive?: boolean
}

interface NavGroup {
  title?: string
  items: NavItem[]
}

interface WorkspaceSidebarProps {
  groups: NavGroup[]
  logo?: React.ReactNode
  theme?: "admin" | "portal" | "sales" | "staff"
  currentPath?: string
}

export function WorkspaceSidebar({ groups, logo, theme = "portal", currentPath }: WorkspaceSidebarProps) {
  let themeClasses = "bg-white dark:bg-zinc-900 border-e border-zinc-200 dark:border-zinc-800"
  if (theme === "admin") themeClasses = "bg-zinc-950 dark:bg-zinc-950 border-e border-zinc-800 text-zinc-100"
  
  return (
    <aside className={`hidden md:flex flex-col w-64 flex-shrink-0 ${themeClasses}`}>
      <div className="flex h-16 items-center px-6 border-b border-inherit">
        {logo ? logo : <span className="text-xl font-bold font-cairo text-primary">ZOOMA</span>}
      </div>
      <div className="flex-1 overflow-y-auto py-4 px-4 space-y-6">
        {groups.map((group, i) => (
          <div key={i} className="space-y-2">
            {group.title && (
              <h4 className={`px-2 text-xs font-semibold tracking-wider uppercase ${theme === 'admin' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                {group.title}
              </h4>
            )}
            <nav className="space-y-1">
              {group.items.map((item, j) => (
                <SidebarLink key={j} item={item} theme={theme} currentPath={currentPath} />
              ))}
            </nav>
          </div>
        ))}
      </div>
    </aside>
  )
}

function SidebarLink({ item, theme, currentPath }: { item: NavItem, theme: string, currentPath?: string }) {
  let isActive = false
  if (item.isActive !== undefined) {
    isActive = item.isActive
  } else if (currentPath) {
    const isWorkspaceRoot = item.href === "/admin" || item.href === "/portal" || item.href === "/sales" || item.href === "/staff"
    if (isWorkspaceRoot) {
      isActive = currentPath === item.href
    } else {
      isActive = currentPath === item.href || currentPath.startsWith(`${item.href}/`)
    }
  }

  return (
    <Link 
      href={item.href}
      className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
        isActive 
          ? (theme === 'admin' ? 'bg-primary/20 text-primary-foreground font-semibold' : 'bg-primary/10 text-primary font-semibold')
          : (theme === 'admin' ? 'text-zinc-300 hover:bg-zinc-800 hover:text-white' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800')
      }`}
    >
      {item.icon && <span className="shrink-0">{item.icon}</span>}
      <span>{item.title}</span>
    </Link>
  )
}
