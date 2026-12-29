import React, { createContext, useContext, useRef } from 'react'
import { cn } from '@/lib/cn'

interface TabsContextValue {
  value: string
  onValueChange: (val: string) => void
  variant: 'underline' | 'pill'
}

const TabsContext = createContext<TabsContextValue | null>(null)

function useTabsContext() {
  const ctx = useContext(TabsContext)
  if (!ctx) throw new Error('Tabs components must be used inside <Tabs>')
  return ctx
}

export interface TabsProps {
  value: string
  onValueChange: (val: string) => void
  variant?: 'underline' | 'pill'
  className?: string
  children: React.ReactNode
}

export function Tabs({ value, onValueChange, variant = 'underline', className, children }: TabsProps) {
  return (
    <TabsContext.Provider value={{ value, onValueChange, variant }}>
      <div className={cn('flex flex-col', className)}>{children}</div>
    </TabsContext.Provider>
  )
}

export function TabsList({
  className,
  children,
  'aria-label': ariaLabel,
}: {
  className?: string
  children: React.ReactNode
  'aria-label'?: string
}) {
  const { variant } = useTabsContext()
  const listRef = useRef<HTMLDivElement>(null)

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const tabs = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]:not([disabled])') ?? [])
    const idx = tabs.indexOf(document.activeElement as HTMLButtonElement)
    if (idx === -1 || tabs.length === 0) return
    e.preventDefault()
    const next = e.key === 'ArrowRight' ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length
    tabs[next].focus()
    tabs[next].click()
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={cn(
        variant === 'underline'
          ? 'flex items-center gap-4 border-b border-border'
          : 'inline-flex items-center gap-0.5 rounded-md bg-subtle p-0.5',
        className
      )}
    >
      {children}
    </div>
  )
}

export function TabsTrigger({
  value,
  className,
  children,
}: {
  value: string
  className?: string
  children: React.ReactNode
}) {
  const ctx = useTabsContext()
  const active = ctx.value === value

  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      tabIndex={active ? 0 : -1}
      onClick={() => ctx.onValueChange(value)}
      className={cn(
        'cursor-pointer whitespace-nowrap text-xs font-medium transition-[color,background-color,border-color] duration-[120ms] ease-[cubic-bezier(0.23,1,0.32,1)]',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
        ctx.variant === 'underline'
          ? cn(
              '-mb-px border-b-2 py-2.5',
              active ? 'border-brand text-text-primary font-semibold' : 'border-transparent text-text-muted hover:text-text-primary'
            )
          : cn(
              'rounded px-2.5 py-1',
              active ? 'bg-card text-text-primary font-semibold shadow-sm' : 'text-text-muted hover:text-text-primary'
            ),
        className
      )}
    >
      {children}
    </button>
  )
}

export function TabsContent({
  value,
  className,
  children,
}: {
  value: string
  className?: string
  children: React.ReactNode
}) {
  const ctx = useTabsContext()
  if (ctx.value !== value) return null
  return (
    <div role="tabpanel" className={cn('min-h-0 flex-1', className)}>
      {children}
    </div>
  )
}
