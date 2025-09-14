import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-bold ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 shadow-lg border border-[#404040]/20 transition-all duration-300",
  {
    variants: {
      variant: {
        default: "bg-gradient-to-r from-[#404040] via-[#303030] to-[#404040] hover:from-[#303030] hover:via-[#404040] hover:to-[#303030] text-white",
        destructive:
          "bg-gradient-to-r from-red-500 via-red-600 to-red-500 hover:from-red-600 hover:via-red-500 hover:to-red-600 text-white",
        outline:
          "border-2 border-[#404040] bg-gradient-to-b from-white to-gray-50 hover:from-gray-50 hover:to-white text-[#404040] hover:text-[#303030]",
        secondary:
          "bg-gradient-to-r from-gray-500 via-gray-600 to-gray-500 hover:from-gray-600 hover:via-gray-500 hover:to-gray-600 text-white",
        ghost: "bg-transparent hover:bg-gradient-to-b hover:from-[#eeeae3] hover:to-[#dcd5cf] text-[#404040] hover:text-[#303030]",
        link: "text-[#404040] underline-offset-4 hover:underline hover:text-[#303030]",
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
      boxShadow: '0 8px 25px rgba(64, 64, 64, 0.3), 0 3px 10px rgba(64, 64, 64, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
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
