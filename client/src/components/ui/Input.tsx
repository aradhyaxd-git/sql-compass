import React, { forwardRef } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/cn'

const inputVariants = cva(
  [
    'w-full rounded-md border bg-card text-text-primary placeholder:text-text-subtle',
    'transition-[border-color,background-color] duration-[120ms] ease-[cubic-bezier(0.23,1,0.32,1)]',
    'focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-brand focus-visible:border-brand',
    'disabled:cursor-not-allowed disabled:opacity-60',
  ],
  {
    variants: {
      size: {
        sm: 'h-8 px-2.5 text-[13px]',
        md: 'h-10 px-3 text-sm',
      },
      invalid: {
        true: 'border-danger focus-visible:outline-danger focus-visible:border-danger',
        false: 'border-border-strong',
      },
    },
    defaultVariants: {
      size: 'md',
      invalid: false,
    },
  }
)

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'>,
    Omit<VariantProps<typeof inputVariants>, 'invalid'> {
  label?: string
  error?: string
  helperText?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, leftIcon, rightIcon, size, style, className, disabled, id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)
    const isMono = props.type === 'password' || props.inputMode === 'numeric'

    return (
      <div className="flex w-full flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-xs font-medium text-text-secondary">
            {label}
          </label>
        )}

        <div className="relative flex w-full items-center">
          {leftIcon && (
            <span
              className={cn(
                'pointer-events-none absolute left-3 flex items-center justify-center',
                error ? 'text-danger' : 'text-text-muted'
              )}
            >
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            style={style}
            className={cn(
              inputVariants({ size, invalid: Boolean(error) }),
              isMono ? 'font-mono' : 'font-sans',
              leftIcon && 'pl-9',
              rightIcon && 'pr-9',
              className
            )}
            {...props}
          />

          {rightIcon && (
            <span className="absolute right-3 flex items-center justify-center text-text-muted">
              {rightIcon}
            </span>
          )}
        </div>

        {error ? (
          <span className="text-xs leading-snug text-danger">{error}</span>
        ) : helperText ? (
          <span className="text-xs leading-snug text-text-muted">{helperText}</span>
        ) : null}
      </div>
    )
  }
)

Input.displayName = 'Input'
export default Input
