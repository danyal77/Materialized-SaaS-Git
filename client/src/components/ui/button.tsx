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
  'data-cta'?: string | boolean
  'data-cta-variant'?: 'primary' | 'secondary' | 'accent' | 'enhanced'
  'data-testid'?: string
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    
    // Enhanced CTA detection logic
    const isCTA = 
      className?.includes('cta-button') || 
      props['data-cta'] === 'true' || 
      props['data-cta'] === true ||
      // Auto-detect CTA buttons based on common patterns
      (props['data-testid'] && (
        props['data-testid'].includes('submit') ||
        props['data-testid'].includes('upload') ||
        props['data-testid'].includes('book') ||
        props['data-testid'].includes('start') ||
        props['data-testid'].includes('subscribe') ||
        props['data-testid'].includes('apply') ||
        props['data-testid'].includes('refer') ||
        props['data-testid'].includes('continue') ||
        props['data-testid'].includes('checkout') ||
        props['data-testid'].includes('payment') ||
        props['data-testid'].includes('get-started') ||
        props['data-testid'].includes('sign-up') ||
        props['data-testid'].includes('login-submit')
      )) ||
      // Auto-detect based on button text content
      (typeof props.children === 'string' && (
        props.children.toLowerCase().includes('upload') ||
        props.children.toLowerCase().includes('book demo') ||
        props.children.toLowerCase().includes('start free trial') ||
        props.children.toLowerCase().includes('subscribe') ||
        props.children.toLowerCase().includes('get started') ||
        props.children.toLowerCase().includes('apply now') ||
        props.children.toLowerCase().includes('refer') ||
        props.children.toLowerCase().includes('continue') ||
        props.children.toLowerCase().includes('sign up') ||
        props.children.toLowerCase().includes('buy now')
      ))
    
    // Exclude sidebar and navigation buttons from 3D effects
    const isExcluded = 
      props['data-testid']?.includes('sidebar') ||
      props['data-testid']?.includes('nav-') ||
      props['data-testid']?.includes('mobile-nav') ||
      className?.includes('nav-') ||
      className?.includes('sidebar')
    
    // Determine 3D variant based on button variant and data attributes
    const ctaVariant = props['data-cta-variant'] || 
      (variant === 'default' ? 'primary' : 
       variant === 'secondary' ? 'secondary' : 
       variant === 'outline' ? 'accent' : 'primary')
    
    // Apply 3D classes only to CTA buttons (not excluded)
    const apply3D = isCTA && !isExcluded
    
    const threeDClasses = apply3D ? [
      'cta-button-3d',
      `cta-button-3d-${ctaVariant}`,
      // Add enhanced effects for primary actions
      (props['data-cta-variant'] === 'enhanced' || 
       props['data-testid']?.includes('get-started') ||
       props['data-testid']?.includes('book') ||
       props['data-testid']?.includes('start-free-trial')
      ) ? 'cta-button-3d-enhanced' : ''
    ].filter(Boolean).join(' ') : ''
    
    return (
      <Comp
        className={cn(buttonVariants({ variant, size }), threeDClasses, className)}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
