import * as React from "react"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"

export interface BreadcrumbItem {
  title: string
  href?: string
}

export function WorkspaceBreadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  if (!items || items.length === 0) return null

  return (
    <nav className="flex text-sm text-zinc-500 font-medium" aria-label="Breadcrumb">
      <ol className="flex items-center space-x-2 space-x-reverse">
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <li key={index} className="flex items-center">
              {index > 0 && <ChevronLeft className="h-4 w-4 mx-1 text-zinc-400 shrink-0" />}
              {isLast || !item.href ? (
                <span className="text-zinc-900 dark:text-zinc-100" aria-current="page">
                  {item.title}
                </span>
              ) : (
                <Link href={item.href} className="hover:text-primary transition-colors">
                  {item.title}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
