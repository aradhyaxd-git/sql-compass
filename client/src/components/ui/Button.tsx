import React, { forwardRef } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/cn'

export const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium select-none',
    'cursor-pointer transition-[background-color,border-color,color,opacity,transform] duration-[120ms] ease-[cubic-bezier(0.23,1,0.32,1)]',
    'active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
  ],
  {
    variants: {
      variant: {
        primary: 'bg-brand text-brand-on border border-brand hover:bg-brand-hover hover:border-brand-hover',
        secondary: 'bg-subtle text-text-primary border border-border-strong hover:bg-elevated',
        outline: 'bg-transparent text-text-primary border border-border-strong hover:bg-subtle',
        ghost: 'bg-transparent text-text-secondary border border-transparent hover:bg-subtle hover:text-text-primary',
        danger: 'bg-danger-bg text-danger border border-danger/30 hover:opacity-90',
      },
      size: {
        xs: 'h-7 px-2.5 text-xs rounded-md',
        sm: 'h-8 px-3 text-[13px] rounded-md',
        md: 'h-9 px-4 text-sm rounded-md',
        lg: 'h-10 px-5 text-sm rounded-md',
        icon: 'h-8 w-8 rounded-md p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant, size, loading = false, disabled, className, children, type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      >
        {loading && (
          <span
            aria-hidden="true"
            className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        )}
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'
export default Button
