import React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/cn'

export const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium whitespace-nowrap',
  {
    variants: {
      variant: {
        brand: 'bg-brand-muted text-brand',
        success: 'bg-online-bg text-online',
        warning: 'bg-warning-bg text-warning',
        error: 'bg-danger-bg text-danger',
        danger: 'bg-danger-bg text-danger',
        xp: 'bg-xp-bg text-xp',
        neutral: 'bg-subtle text-text-secondary',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  }
)

export interface BadgeProps extends VariantProps<typeof badgeVariants> {
  label?: string
  children?: React.ReactNode
  className?: string
}

export function Badge({ label, children, variant, className }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)}>
      {children ?? label}
    </span>
  )
}

export default Badge
