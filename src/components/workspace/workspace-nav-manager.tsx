"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { WorkspaceSidebar } from "./workspace-sidebar"
import { WorkspaceMobileDrawer } from "./workspace-mobile-drawer"
import { WorkspaceHeader } from "./workspace-header"

interface WorkspaceNavManagerProps {
  groups: any[]
  logo?: React.ReactNode
  theme?: "admin" | "portal" | "sales" | "staff"
  headerContent?: React.ReactNode
  children?: React.ReactNode
}

export function WorkspaceNavManager({ groups, logo, theme = "portal", headerContent, children }: WorkspaceNavManagerProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false)
  const pathname = usePathname()

  // Close mobile menu on route change
  React.useEffect(() => {
    if (isMobileMenuOpen) {
      setTimeout(() => setIsMobileMenuOpen(false), 0)
    }
  }, [pathname, isMobileMenuOpen])

  return (
    <>
      <WorkspaceSidebar 
        groups={groups} 
        logo={logo} 
        theme={theme} 
        currentPath={pathname} 
      />
      
      <WorkspaceMobileDrawer 
        isOpen={isMobileMenuOpen} 
        onClose={() => setIsMobileMenuOpen(false)} 
        groups={groups} 
        logo={logo} 
        theme={theme} 
        currentPath={pathname} 
      />
      
      <div className="flex w-full flex-1 flex-col min-w-0">
        <WorkspaceHeader 
          theme={theme} 
          onMenuClick={() => setIsMobileMenuOpen(true)}
          isMenuOpen={isMobileMenuOpen}
        >
          {headerContent}
        </WorkspaceHeader>
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </>
  )
}
