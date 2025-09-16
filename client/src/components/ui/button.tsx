import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-bold ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 shadow-lg border border-primary/20 transition-all duration-300",
  {
    variants: {
      variant: {
        default: "bg-gradient-to-r from-primary via-primary/80 to-primary hover:from-primary/80 hover:via-primary hover:to-primary/80 text-primary-foreground",
        destructive:
          "bg-gradient-to-r from-red-500 via-red-600 to-red-500 hover:from-red-600 hover:via-red-500 hover:to-red-600 text-white",
        outline:
          "border border-primary bg-gradient-to-b from-white to-muted hover:from-muted hover:to-white text-primary hover:text-primary/80",
        secondary:
          "bg-gradient-to-r from-secondary via-secondary/80 to-secondary hover:from-secondary/80 hover:via-secondary hover:to-secondary/80 text-secondary-foreground",
        ghost: "bg-transparent hover:bg-gradient-to-b hover:from-accent/20 hover:to-muted text-primary hover:text-primary/80",
        link: "text-primary underline-offset-4 hover:underline hover:text-primary/80",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-lg px-3",
        lg: "h-11 rounded-xl px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  'data-cta'?: string
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    
    // Only apply 3D effects to CTA buttons (buttons with cta-button class or data-cta attribute)
    const isCTA = className?.includes('cta-button') || props['data-cta'] === 'true'
    
    const ctaStyles = isCTA ? {
      boxShadow: '0 8px 25px hsl(240, 8%, 25%, 0.3), 0 3px 10px hsl(240, 8%, 25%, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
    } : {}
    
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        style={ctaStyles}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
