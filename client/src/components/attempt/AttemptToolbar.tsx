import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Play, RotateCcw, Check, AlignLeft } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import type { Difficulty } from '@/types/assignment.types'
import { getRunShortcut } from '@/utils/platform'

const DIFFICULTY_LABELS: Record<Difficulty, { label: string; variant: 'success' | 'warning' | 'danger' }> = {
  easy: { label: 'Foundations', variant: 'success' },
  medium: { label: 'Intermediate', variant: 'warning' },
  hard: { label: 'Advanced', variant: 'danger' },
}

interface AttemptToolbarProps {
  title: string
  difficulty: Difficulty
  sql: string
  queryLoading: boolean
  formatted?: boolean
  onFormat: () => void
  onReset: () => void
  onRun: () => void
}

export const AttemptToolbar: React.FC<AttemptToolbarProps> = ({
  title,
  difficulty,
  sql,
  queryLoading,
  formatted = false,
  onFormat,
  onReset,
  onRun,
}) => {
  const cfg = DIFFICULTY_LABELS[difficulty] || DIFFICULTY_LABELS.easy

  return (
    <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4">
      <div className="flex min-w-0 items-center gap-2.5">
        <Link
          to="/dashboard"
          aria-label="Back to dashboard"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-subtle text-text-secondary transition-[color,border-color] duration-[120ms] hover:border-brand hover:text-text-primary"
        >
          <ArrowLeft size={14} />
        </Link>

        <span className="h-4 w-px shrink-0 bg-border" aria-hidden="true" />

        <h1 className="truncate text-sm font-semibold tracking-tight text-text-primary">
          {title}
        </h1>

        <Badge variant={cfg.variant}>{cfg.label}</Badge>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onFormat}
          disabled={!sql.trim()}
          title="Format SQL query"
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-subtle px-2.5 text-xs font-medium text-text-secondary transition-[color,background-color] duration-[120ms] hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          {formatted ? <Check size={12} className="text-online" /> : <AlignLeft size={12} />}
          <span>{formatted ? 'Formatted' : 'Format'}</span>
        </button>

        {sql.trim() !== '' && (
          <button
            type="button"
            onClick={onReset}
            title="Reset editor"
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-subtle px-2.5 text-xs font-medium text-text-secondary transition-[color,background-color] duration-[120ms] hover:text-text-primary"
          >
            <RotateCcw size={12} />
            <span>Reset</span>
          </button>
        )}

        <button
          type="button"
          onClick={onRun}
          className={
            queryLoading
              ? 'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-danger/30 bg-danger-bg px-3.5 text-xs font-semibold text-danger transition-[opacity,transform] duration-[120ms] active:scale-[0.98]'
              : 'inline-flex h-8 cursor-pointer items-center gap-2 rounded-md border border-brand bg-brand px-3.5 text-xs font-semibold text-brand-on transition-[background-color,border-color,transform] duration-[120ms] hover:bg-brand-hover hover:border-brand-hover active:scale-[0.98]'
          }
        >
          {queryLoading ? (
            <span>Cancel</span>
          ) : (
            <>
              <Play size={12} fill="currentColor" />
              <span>Run</span>
              <kbd className="rounded bg-black/15 px-1.5 py-0.5 font-mono text-xs leading-none">
                {getRunShortcut()}
              </kbd>
            </>
          )}
        </button>
      </div>
    </div>
  )
}

export default AttemptToolbar
