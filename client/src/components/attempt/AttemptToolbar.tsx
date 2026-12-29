import React from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ArrowLeft, Play, Square, RotateCcw, Check, AlignLeft } from 'lucide-react'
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
  const shouldReduceMotion = useReducedMotion()

  return (
    <div className="relative flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4">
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
          className="inline-flex h-8 min-w-[92px] cursor-pointer items-center justify-center gap-1.5 rounded-md border border-border bg-subtle px-2.5 text-xs font-medium text-text-secondary transition-[color,background-color,border-color] duration-[120ms] hover:border-border-strong hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          <AnimatePresence mode="wait" initial={false}>
            {formatted ? (
              <motion.span
                key="formatted"
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.14, ease: [0.23, 1, 0.32, 1] }}
                className="inline-flex items-center gap-1.5 text-online"
              >
                <Check size={12} />
                <span>Formatted</span>
              </motion.span>
            ) : (
              <motion.span
                key="format"
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.14, ease: [0.23, 1, 0.32, 1] }}
                className="inline-flex items-center gap-1.5"
              >
                <AlignLeft size={12} />
                <span>Format</span>
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        {sql.trim() !== '' && (
          <button
            type="button"
            onClick={onReset}
            title="Reset editor"
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-subtle px-2.5 text-xs font-medium text-text-secondary transition-[color,background-color,border-color] duration-[120ms] hover:border-border-strong hover:text-text-primary"
          >
            <RotateCcw size={12} />
            <span>Reset</span>
          </button>
        )}

        <button
          type="button"
          onClick={onRun}
          aria-busy={queryLoading}
          className={
            queryLoading
              ? 'inline-flex h-8 min-w-[112px] cursor-pointer items-center justify-center gap-1.5 rounded-md border border-danger/35 bg-danger-bg px-3.5 text-xs font-semibold text-danger transition-[background-color,border-color,color,transform] duration-[150ms] hover:border-danger/55 active:scale-[0.98]'
              : 'inline-flex h-8 min-w-[112px] cursor-pointer items-center justify-center gap-2 rounded-md border border-brand bg-brand px-3.5 text-xs font-semibold text-brand-on transition-[background-color,border-color,color,transform] duration-[150ms] hover:border-brand-hover hover:bg-brand-hover active:scale-[0.98]'
          }
        >
          <AnimatePresence mode="wait" initial={false}>
            {queryLoading ? (
              <motion.span
                key="cancel"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -2 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.14, ease: [0.23, 1, 0.32, 1] }}
                className="inline-flex items-center gap-1.5"
              >
                <Square size={10} fill="currentColor" />
                <span>Cancel</span>
              </motion.span>
            ) : (
              <motion.span
                key="run"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -2 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.14, ease: [0.23, 1, 0.32, 1] }}
                className="inline-flex items-center gap-2"
              >
                <Play size={12} fill="currentColor" />
                <span>Run</span>
                <kbd className="rounded bg-black/15 px-1.5 py-0.5 font-mono text-xs leading-none">
                  {getRunShortcut()}
                </kbd>
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* Animated Cobalt Indigo progress hairline along bottom edge while executing */}
      <AnimatePresence>
        {queryLoading && (
          <motion.div
            key="run-progress-track"
            aria-hidden="true"
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.16 }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden bg-brand-muted"
          >
            {shouldReduceMotion ? (
              <div className="h-full w-full bg-brand opacity-70" />
            ) : (
              <motion.div
                className="h-full w-[38%] rounded-full bg-brand"
                initial={{ x: '-100%' }}
                animate={{ x: '360%' }}
                transition={{
                  repeat: Infinity,
                  duration: 1.15,
                  ease: [0.4, 0, 0.2, 1],
                }}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default AttemptToolbar
