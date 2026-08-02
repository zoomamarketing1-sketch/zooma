"use client"
import * as React from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface AccordionItemProps {
  title: string
  children: React.ReactNode
  isOpen?: boolean
  onClick?: () => void
}

export function Accordion({ items }: { items: Omit<AccordionItemProps, "isOpen" | "onClick">[] }) {
  const [openIndex, setOpenIndex] = React.useState<number | null>(null)

  return (
    <div className="flex flex-col gap-3">
      {items.map((item, index) => (
        <div key={index} className="border border-border-subtle rounded-lg bg-surface overflow-hidden">
          <button
            onClick={() => setOpenIndex(openIndex === index ? null : index)}
            className="flex w-full items-center justify-between p-4 text-start font-medium focus-ring transition-colors hover:bg-surface-muted"
            aria-expanded={openIndex === index}
          >
            <span className="text-primary">{item.title}</span>
            <ChevronDown 
              className={cn(
                "h-5 w-5 text-secondary transition-transform duration-200", 
                openIndex === index && "rotate-180"
              )} 
            />
          </button>
          <div 
            className={cn(
              "grid transition-all duration-200 ease-in-out",
              openIndex === index ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
            )}
          >
            <div className="overflow-hidden">
              <div className="p-4 pt-0 text-secondary leading-relaxed text-sm">
                {item.children}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
