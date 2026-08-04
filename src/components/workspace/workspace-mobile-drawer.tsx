import * as React from "react"
import { X } from "lucide-react"

interface WorkspaceMobileDrawerProps {
  isOpen: boolean
  onClose: () => void
  groups: any[]
  logo?: React.ReactNode
  theme?: "admin" | "portal" | "sales" | "staff"
  currentPath?: string
}

export function WorkspaceMobileDrawer({ isOpen, onClose, groups, logo, theme = "portal", currentPath }: WorkspaceMobileDrawerProps) {
  const drawerRef = React.useRef<HTMLDivElement>(null)
  
  // Handle escape key and body scroll lock
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    
    if (isOpen) {
      document.addEventListener("keydown", handleEscape)
      // Body scroll lock
      const originalStyle = window.getComputedStyle(document.body).overflow
      document.body.style.overflow = 'hidden'
      
      // Focus trap setup: focus the first element (close button)
      const closeBtn = drawerRef.current?.querySelector('button')
      if (closeBtn) closeBtn.focus()

      return () => {
        document.removeEventListener("keydown", handleEscape)
        document.body.style.overflow = originalStyle
      }
    }
  }, [isOpen, onClose])

  // Focus trap logic
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab') return
    
    if (drawerRef.current) {
      const focusableElements = drawerRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
      const firstElement = focusableElements[0] as HTMLElement
      const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement.focus()
          e.preventDefault()
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement.focus()
          e.preventDefault()
        }
      }
    }
  }

  if (!isOpen) return null

  let themeClasses = "bg-white dark:bg-zinc-900 border-e border-zinc-200 dark:border-zinc-800"
  if (theme === "admin") themeClasses = "bg-zinc-950 dark:bg-zinc-950 border-e border-zinc-800 text-zinc-100"

  return (
    <div className="fixed inset-0 z-50 flex md:hidden">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
      <div 
        id="workspace-mobile-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation Menu"
        ref={drawerRef}
        onKeyDown={handleKeyDown}
        className={`relative flex w-64 max-w-sm flex-col h-full shadow-xl ${themeClasses}`}
      >
        <div className="absolute top-0 end-0 pt-4 pe-4">
          <button
            type="button"
            className="flex items-center justify-center h-10 w-10 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-inherit focus:outline-none focus:ring-2 focus:ring-primary"
            onClick={onClose}
          >
            <span className="sr-only">Close sidebar</span>
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
        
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
                {group.items.map((item: any, j: number) => {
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
                    <a
                      key={j}
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                        isActive 
                          ? (theme === 'admin' ? 'bg-primary/20 text-primary-foreground font-semibold' : 'bg-primary/10 text-primary font-semibold')
                          : (theme === 'admin' ? 'text-zinc-300 hover:bg-zinc-800 hover:text-white' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800')
                      }`}
                    >
                      {item.icon && <span className="shrink-0">{item.icon}</span>}
                      <span>{item.title}</span>
                    </a>
                  )
                })}
              </nav>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
