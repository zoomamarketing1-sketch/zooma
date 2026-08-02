"use client"
import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"
import { Logo } from "@/components/ui/logo"

import { cn } from "@/lib/utils"

const NAV_LINKS = [
  { href: "/", label: "الرئيسية" },
  { href: "/services", label: "الخدمات" },
  { href: "/launch-package", label: "باقة الانطلاق" },
  { href: "/work", label: "أعمالنا" },
  { href: "/about", label: "من نحن" },
  { href: "/faq", label: "الأسئلة الشائعة" },
]

export function PublicHeader() {
  const pathname = usePathname()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)



  // Handle escape key and focus trap
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isMobileMenuOpen) return

      if (e.key === "Escape") {
        setIsMobileMenuOpen(false)
        buttonRef.current?.focus()
      }

      // Basic focus trap
      if (e.key === "Tab" && menuRef.current) {
        const focusableElements = menuRef.current.querySelectorAll(
          'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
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

    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden" // Scroll lock
      document.addEventListener("keydown", handleKeyDown)
      // Focus first element slightly after render
      setTimeout(() => {
        const firstFocusable = menuRef.current?.querySelector('a, button') as HTMLElement
        firstFocusable?.focus()
      }, 50)
    } else {
      document.body.style.overflow = ""
    }

    return () => {
      document.body.style.overflow = ""
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isMobileMenuOpen])

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border-subtle bg-surface/90 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-7xl">
        <Logo />
        
        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6" aria-label="القائمة الرئيسية">
          {NAV_LINKS.map((link) => (
            <Link 
              key={link.href} 
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-brand focus-ring rounded-sm px-1",
                pathname === link.href ? "text-brand" : "text-secondary"
              )}
              aria-current={pathname === link.href ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        
        <div className="hidden md:flex items-center gap-4">
          <Link href="/login" className="text-sm font-medium text-secondary hover:text-brand transition-colors focus-ring rounded-sm px-2 py-1">
            تسجيل الدخول
          </Link>
          <Link href="/book" className="inline-flex items-center justify-center rounded-md font-medium transition-colors focus-ring disabled:pointer-events-none disabled:opacity-50 bg-brand text-brand-foreground hover:bg-brand-hover active:bg-brand-active shadow-sm h-10 px-4 py-2">
            احجز مكالمة
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button 
          ref={buttonRef}
          className="md:hidden p-2 -mr-2 text-primary focus-ring rounded-md"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label={isMobileMenuOpen ? "إغلاق القائمة" : "فتح القائمة"}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-menu"
        >
          {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {isMobileMenuOpen && (
        <div 
          id="mobile-menu"
          ref={menuRef}
          className="md:hidden border-t border-border-subtle bg-surface absolute w-full h-[calc(100vh-4rem)] overflow-y-auto"
        >
          <nav className="flex flex-col p-4 gap-4" aria-label="قائمة الهاتف المحمول">
            {NAV_LINKS.map((link) => (
              <Link 
                key={link.href} 
                href={link.href}
                className={cn(
                  "text-lg font-medium p-2 rounded-md hover:bg-surface-muted transition-colors focus-ring",
                  pathname === link.href ? "text-brand bg-brand-subtle" : "text-secondary"
                )}
                aria-current={pathname === link.href ? "page" : undefined}
                onClick={() => {
                  setIsMobileMenuOpen(false)
                  buttonRef.current?.focus()
                }}
              >
                {link.label}
              </Link>
            ))}
            <div className="flex flex-col gap-3 pt-4 border-t border-border-subtle">
              <Link href="/book" className="inline-flex items-center justify-center rounded-md font-medium transition-colors focus-ring disabled:pointer-events-none disabled:opacity-50 bg-brand text-brand-foreground hover:bg-brand-hover active:bg-brand-active shadow-sm h-10 px-4 py-2 w-full">
                احجز مكالمة
              </Link>
              <Link href="/login" className="inline-flex items-center justify-center rounded-md font-medium transition-colors focus-ring disabled:pointer-events-none disabled:opacity-50 border border-border-strong bg-transparent hover:bg-surface-muted text-primary h-10 px-4 py-2 w-full">
                تسجيل الدخول
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
