import Image from "next/image"
import Link from "next/link"
import { cn } from "@/lib/utils"

export function Logo({ className, isDark = false }: { className?: string, isDark?: boolean }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2 focus-ring rounded-sm", className)} aria-label="زوما - الرئيسية">
      <div className="relative h-8 w-8 sm:h-10 sm:w-10 overflow-hidden rounded-md bg-white">
        <Image 
          src="/brand/zooma-logo-reference.jpg" 
          alt="ZOOMA Logo Reference" 
          fill 
          className="object-contain" 
          sizes="(max-width: 640px) 32px, 40px"
        />
      </div>
      <span className={cn(
        "font-bold text-xl tracking-tight",
        isDark ? "text-white" : "text-primary"
      )}>
        ZOOMA
      </span>
    </Link>
  )
}
