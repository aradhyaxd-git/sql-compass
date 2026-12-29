import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronRight, ChevronDown, ChevronUp } from 'lucide-react'
import LatticeLoader from '@/components/ui/LatticeLoader'
import Needle from '@/components/mascot/Needle'
import type { HintData } from '@/types/query.types'
import { DURATION, EASE_OUT } from '@/lib/motion'

interface HintPanelProps {
  hintData?: HintData | null
  hint: string | null
  isLoading: boolean
  onRequest: () => void
  onClear: () => void
}

function LevelBadge({ level }: { level: 1 | 2 | 3 }) {
  const cfg = {
    1: { label: '1 of 3', color: 'var(--status-online)', bg: 'var(--status-online-bg)' },
    2: { label: '2 of 3', color: 'var(--status-warning)', bg: 'var(--status-warning-bg)' },
    3: { label: '3 of 3', color: 'var(--brand-primary)', bg: 'var(--brand-muted)' },
  }[level]

  return (
    <span
      className="rounded px-2 py-0.5 font-mono text-xs font-medium"
      style={{ color: cfg.color, background: cfg.bg }}
    >
      {cfg.label}
    </span>
  )
}

export default function HintPanel({ hintData, hint, isLoading, onRequest, onClear }: HintPanelProps) {
  const [collapsed, setCollapsed] = useState(false)
  const activeLevel = (hintData?.level as 1 | 2 | 3) || 1

  return (
    <div className="border-t border-border bg-card px-4 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-expanded={!collapsed}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded text-[13px] font-semibold text-text-primary transition-[color] duration-[120ms] hover:text-brand"
          >
            {collapsed ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            <Needle state={isLoading ? 'running' : hint ? 'correct' : 'idle'} size={20} />
            <span>Hints</span>
          </button>

          {hint && !isLoading && <LevelBadge level={activeLevel} />}

          {hintData?.fromCache && (
            <span className="rounded bg-brand-muted px-1.5 py-0.5 font-mono text-xs text-brand">
              Cached
            </span>
          )}

          {hintData?.concept && (
            <span className="rounded bg-subtle px-2 py-0.5 font-mono text-xs text-text-secondary">
              {hintData.concept}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {hint && !isLoading && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Dismiss hint"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded text-text-muted transition-[color,background-color] duration-[120ms] hover:bg-subtle hover:text-text-primary"
            >
              <X size={14} />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setCollapsed(false)
              onRequest()
            }}
            disabled={isLoading}
            className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border border-brand bg-brand px-3 text-xs font-medium text-brand-on transition-[background-color,border-color,opacity] duration-[120ms] hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? (
              <span>Generating…</span>
            ) : (
              <>
                <span>{hint ? 'Next hint' : 'Show hint'}</span>
                {hint && <ChevronRight size={13} />}
              </>
            )}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            key="hint-body"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: DURATION.base, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            <div className="pt-2.5">
              {isLoading && (
                <div className="py-1 text-brand">
                  <LatticeLoader
                    status="working"
                    label="Generating hint"
                    doneLabel="Ready in"
                    errorLabel="Failed after"
                    pattern="orbit"
                    grid={3}
                    shape="round"
                    fontSize={13}
                    showTimer
                  />
                </div>
              )}

              {hint && !isLoading && (
                <div className="rounded-r-md border-l-2 border-brand bg-subtle px-3.5 py-2.5 text-[13px] leading-relaxed text-text-primary">
                  {hint}
                </div>
              )}

              {!hint && !isLoading && (
                <p className="text-xs text-text-muted">
                  Progressive hints (1 of 3 to 3 of 3) nudge you toward the concept without spoiling the query.
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}