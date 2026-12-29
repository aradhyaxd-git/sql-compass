import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface PaginationProps {
  page: number
  pageCount: number
  total: number
  pageSize: number
  onPageChange: (page: number) => void
  className?: string
}

export function Pagination({
  page,
  pageCount,
  total,
  pageSize,
  onPageChange,
  className,
}: PaginationProps) {
  if (total === 0) return null

  const start = (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, total)
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1)

  return (
    <nav
      aria-label="Pagination"
      className={cn('flex flex-wrap items-center justify-between gap-3 text-xs text-text-muted', className)}
    >
      <span className="font-mono tabular-nums">
        Showing {start}–{end} of {total}
      </span>

      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-border text-text-secondary transition-[background-color,color] duration-[120ms] hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={14} />
        </button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            aria-label={`Page ${p}`}
            aria-current={p === page ? 'page' : undefined}
            onClick={() => onPageChange(p)}
            className={cn(
              'inline-flex h-8 min-w-8 cursor-pointer items-center justify-center rounded border px-2 font-mono text-xs tabular-nums transition-[background-color,border-color,color] duration-[120ms]',
              p === page
                ? 'border-brand bg-brand font-semibold text-brand-on'
                : 'border-border bg-transparent text-text-secondary hover:bg-subtle'
            )}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          aria-label="Next page"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-border text-text-secondary transition-[background-color,color] duration-[120ms] hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </nav>
  )
}

export default Pagination
