import { useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { X, ChevronRight, ArrowUp, ChevronDown, ChevronUp } from 'lucide-react'
import CompassAgentMascot from '@/components/mascot/CompassAgentMascot'
import ThoughtLine from '@/components/ui/ThoughtLine'
import type { HintData } from '@/types/query.types'
import { DURATION, EASE_OUT } from '@/lib/motion'

interface HintPanelProps {
  hintData?: HintData | null
  hint: string | null
  isLoading: boolean
  onRequest: () => void
  onClear: () => void
}

const LEVEL_META: Record<1 | 2 | 3, { label: string; desc: string }> = {
  1: { label: 'Nudge', desc: 'Clause concept' },
  2: { label: 'Approach', desc: 'Query structure' },
  3: { label: 'Guide', desc: 'Key step' },
}

const TRACE_STEPS: Record<1 | 2 | 3, string[]> = {
  1: ['Read current query', 'Classify mistake pattern', 'Draft level 1 nudge'],
  2: ['Read current query', 'Compare expected shape', 'Outline query structure'],
  3: ['Read current query', 'Isolate blocking clause', 'Verify no SQL answer leak'],
}

const QUICK_PROMPTS = [
  'Give me a hint',
  'Why is this failing?',
  'Which clause next?',
]

export default function HintPanel({
  hintData,
  hint,
  isLoading,
  onRequest,
  onClear,
}: HintPanelProps) {
  const [expanded, setExpanded] = useState(true)
  const [selectedPrompt, setSelectedPrompt] = useState<string | null>(null)
  const reduced = useReducedMotion()
  const activeLevel = (hintData?.level as 1 | 2 | 3) || 1
  const meta = LEVEL_META[activeLevel]
  const hasHint = Boolean(hint)
  const allUnlocked = hasHint && activeLevel >= 3
  const showBody = (isLoading || hasHint) && expanded

  const handleAsk = (prompt?: string) => {
    if (isLoading || allUnlocked) return
    if (prompt) setSelectedPrompt(prompt)
    setExpanded(true)
    onRequest()
  }

  return (
    <div
      className="shrink-0 border-t px-3.5 py-2.5 transition-colors"
      style={{
        borderTopColor: hasHint || isLoading ? 'var(--agent-accent-border)' : 'var(--border-default)',
        backgroundColor: 'var(--bg-card)',
      }}
    >
      {/* Expandable agentic assistant output card */}
      <AnimatePresence initial={false}>
        {showBody && (
          <motion.div
            key="agent-output"
            initial={reduced ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reduced ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: DURATION.base, ease: EASE_OUT }}
            className="mb-2.5 overflow-hidden rounded-xl border"
            style={{
              borderColor: 'var(--agent-accent-border)',
              backgroundColor: 'var(--bg-input)',
            }}
          >
            <div className="flex flex-col gap-2.5 px-3.5 py-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <ThoughtLine
                    working={isLoading}
                    label="Compass Agent is analyzing…"
                    doneLabel={`Level ${activeLevel} · ${meta.label}`}
                    glyph="dot"
                    glyphColor="var(--agent-accent)"
                    color="var(--text-primary)"
                    fontSize={12.5}
                    steps={TRACE_STEPS[activeLevel]}
                    collapsible={true}
                    collapseOnSettle={true}
                    showTimer={false}
                  />
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {hintData?.concept && (
                    <span
                      className="rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium"
                      style={{
                        borderColor: 'var(--agent-accent-border)',
                        backgroundColor: 'var(--agent-accent-bg)',
                        color: 'var(--agent-accent)',
                      }}
                    >
                      {hintData.concept}
                    </span>
                  )}
                  {hasHint && !isLoading && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPrompt(null)
                        onClear()
                      }}
                      aria-label="Dismiss hint"
                      className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-text-muted transition-colors hover:bg-subtle hover:text-text-primary"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
              </div>

              {hasHint && !isLoading && (
                <motion.div
                  key={`hint-body-${activeLevel}`}
                  initial={reduced ? false : { opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                  className="border-l-2 pl-3 font-sans text-[13.5px] leading-[1.6] text-text-primary"
                  style={{ borderLeftColor: 'var(--agent-accent)' }}
                >
                  {hint}
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* High-contrast Claude Code-inspired Agent Prompting Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border px-3 py-2 transition-[border-color,box-shadow] duration-150"
        style={{
          borderColor: 'var(--agent-accent-border)',
          backgroundColor: 'var(--agent-accent-bg)',
        }}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <div className="flex shrink-0 items-center justify-center">
            <CompassAgentMascot
              state={isLoading ? 'thinking' : hasHint ? 'happy' : 'idle'}
              size={38}
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-display text-[12.5px] font-semibold text-text-primary">
                Compass Agent
              </span>
              <span
                className="rounded px-1.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.04em]"
                style={{
                  color: 'var(--agent-accent)',
                  backgroundColor: 'var(--bg-card)',
                }}
              >
                {hasHint ? `L${activeLevel}/3` : 'No spoilers'}
              </span>
              {(hasHint || isLoading) && (
                <button
                  type="button"
                  onClick={() => setExpanded((e) => !e)}
                  className="inline-flex cursor-pointer items-center gap-0.5 text-[11px] font-medium text-text-secondary hover:text-text-primary"
                >
                  {expanded ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
                  <span>{expanded ? 'Hide' : 'Show'}</span>
                </button>
              )}
            </div>

            {/* Instant quick-prompt chips when idle; status subtitle when active */}
            {!hasHint && !isLoading ? (
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleAsk(prompt)}
                    className="cursor-pointer rounded-md border border-border bg-card px-2 py-0.5 font-mono text-[11px] text-text-secondary transition-[border-color,color,background-color,transform] duration-150 hover:border-border-strong hover:bg-elevated hover:text-text-primary active:scale-[0.97]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-0.5 truncate font-mono text-[11.5px] text-text-secondary">
                {isLoading
                  ? `Running leak-guarded analysis${selectedPrompt ? ` for “${selectedPrompt}”` : ''}…`
                  : `${meta.desc} unlocked · ${allUnlocked ? 'all levels shown' : `level ${activeLevel + 1} ready`}`}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          {/* Crisp 3-step progress bar */}
          <div
            className="hidden items-center gap-1 sm:flex"
            aria-label={hasHint ? `Hint level ${activeLevel} of 3` : '3 hint levels'}
          >
            {([1, 2, 3] as const).map((step) => (
              <span
                key={step}
                className="h-1.5 w-4 rounded-full transition-colors duration-200"
                style={{
                  backgroundColor:
                    hasHint && step <= activeLevel
                      ? 'var(--agent-accent)'
                      : 'var(--border-strong)',
                }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleAsk()}
            disabled={isLoading || allUnlocked}
            className="btn-sheen inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-[12px] font-semibold transition-[opacity,transform,filter] duration-150 hover:brightness-110 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
            style={{
              backgroundColor: 'var(--agent-accent)',
              color: 'var(--agent-eye)',
            }}
          >
            {isLoading ? (
              <span>Thinking…</span>
            ) : allUnlocked ? (
              <span>3/3 Unlocked</span>
            ) : hasHint ? (
              <>
                <span>Next hint</span>
                <ChevronRight size={13} />
              </>
            ) : (
              <>
                <span>Ask Agent</span>
                <ArrowUp size={13} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
