import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "outline" | "danger"
  size?: "default" | "sm" | "lg" | "icon"
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "default", ...props }, ref) => {
    
    const baseStyles = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-ring disabled:pointer-events-none disabled:opacity-50"
    
    const variants = {
      primary: "bg-brand text-brand-foreground hover:bg-brand-hover active:bg-brand-active shadow-sm",
      secondary: "bg-surface-muted text-primary hover:bg-border-subtle",
      outline: "border border-border-strong bg-transparent hover:bg-surface-muted text-primary",
      ghost: "hover:bg-surface-muted hover:text-primary text-secondary",
      danger: "bg-error text-white hover:opacity-90",
    }
    
    const sizes = {
      default: "h-10 px-4 py-2",
      sm: "h-9 px-3 text-sm",
      lg: "h-11 px-8 text-lg",
      icon: "h-10 w-10",
    }

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
