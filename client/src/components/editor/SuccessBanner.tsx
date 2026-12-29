import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, AlertTriangle, Award } from 'lucide-react'
import type { JudgeVerdict } from '@/types/query.types'

interface SuccessBannerProps {
  rowCount: number
  duration: number
  verdict?: JudgeVerdict
  xpEarned?: number
}

export default function SuccessBanner({
  rowCount,
  duration,
  verdict,
  xpEarned = 0,
}: SuccessBannerProps) {
  const isCorrect = verdict?.correct ?? true

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
        className={`flex items-center gap-3 border-b px-4 py-3 ${
          isCorrect
            ? 'border-online/30 bg-online-bg'
            : 'border-warning/30 bg-warning-bg'
        }`}
      >
        {isCorrect ? (
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-online" />
        ) : (
          <AlertTriangle className="h-4.5 w-4.5 shrink-0 text-warning" />
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span
              className={`font-mono text-xs font-semibold tracking-wider uppercase ${
                isCorrect ? 'text-online' : 'text-warning'
              }`}
            >
              {isCorrect ? 'Challenge Solved' : 'Output Mismatch'}
            </span>

            {isCorrect && xpEarned > 0 && (
              <span className="inline-flex items-center gap-1 rounded bg-xp-bg px-2 py-0.5 font-mono text-xs font-semibold text-xp tabular-nums">
                <Award className="h-3.5 w-3.5" />+{xpEarned} XP Earned
              </span>
            )}

            {isCorrect && xpEarned === 0 && (
              <span className="rounded bg-subtle px-2 py-0.5 font-mono text-xs text-text-muted">
                Already Solved
              </span>
            )}

            <span className="font-mono text-xs text-text-muted tabular-nums">
              {rowCount} {rowCount === 1 ? 'row' : 'rows'} · {duration}ms
            </span>
          </div>

          {!isCorrect && verdict?.message && (
            <div className="mt-1 font-sans text-xs leading-relaxed text-text-primary">
              {verdict.message}
              {verdict.diff && (
                <span className="ml-2 font-mono text-xs text-text-secondary tabular-nums">
                  [Expected {verdict.diff.expectedRowCount} rows,{' '}
                  {verdict.diff.expectedColumnCount} cols]
                </span>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
