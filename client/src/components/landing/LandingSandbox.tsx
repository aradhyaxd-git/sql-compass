import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import { ShieldAlert, RotateCcw, CheckCircle2, Play, ArrowRight } from 'lucide-react'
import Needle, { type NeedleState } from '@/components/mascot/Needle'
import { cn } from '@/lib/cn'

const SPRING = { type: 'spring' as const, stiffness: 420, damping: 32, mass: 0.7 }
const EASE_OUT = [0.23, 1, 0.32, 1] as const

type RunPhase = 'idle' | 'running' | 'done'

interface SandboxStep {
  title: string
  detail: string
}

interface SandboxCase {
  id: string
  label: string
  sql: string
  blocked: boolean
  badge: string
  resultLabel: string
  timing: string
  summary: string
  steps: [SandboxStep, SandboxStep, SandboxStep]
  rows: { id: string; name: string; salary: string; changed?: boolean }[]
}

const CASES: SandboxCase[] = [
  {
    id: 'drop',
    label: 'DROP TABLE',
    sql: 'DROP TABLE employees;',
    blocked: true,
    badge: 'Blocked by sanitizer',
    resultLabel: 'Blocked',
    timing: '1 ms',
    summary: 'Destructive DDL statements are rejected before reaching PostgreSQL.',
    steps: [
      { title: '1. Run SQL', detail: 'DROP TABLE employees' },
      { title: '2. Guardrail checks', detail: 'Sanitizer flags DDL statement' },
      { title: '3. State preserved', detail: 'Schema untouched, 3 rows intact' },
    ],
    rows: [
      { id: '1', name: 'Ava Patel', salary: '145,000' },
      { id: '2', name: 'Liam Chen', salary: '128,000' },
      { id: '3', name: 'Noah Rivera', salary: '96,000' },
    ],
  },
  {
    id: 'rollback',
    label: 'UPDATE + ROLLBACK',
    sql: 'BEGIN;\nUPDATE employees SET salary = salary + 5000 WHERE id = 1;\nROLLBACK;',
    blocked: false,
    badge: 'Rolled back cleanly',
    resultLabel: 'Rolled back cleanly',
    timing: '4 ms',
    summary: 'Write exercises run inside ephemeral transactions and restore original rows.',
    steps: [
      { title: '1. Run SQL', detail: 'UPDATE inside BEGIN block' },
      { title: '2. Guardrail checks', detail: 'Ephemeral txn enforces ROLLBACK' },
      { title: '3. State preserved', detail: 'Ava Patel restored to 145,000' },
    ],
    rows: [
      { id: '1', name: 'Ava Patel', salary: '150,000 → 145,000', changed: true },
      { id: '2', name: 'Liam Chen', salary: '128,000' },
      { id: '3', name: 'Noah Rivera', salary: '96,000' },
    ],
  },
  {
    id: 'timeout',
    label: 'Cross-join guard',
    sql: 'SELECT * FROM orders a CROSS JOIN orders b CROSS JOIN orders c;',
    blocked: true,
    badge: '5s timeout · 500 row cap',
    resultLabel: 'Blocked',
    timing: '5,000 ms',
    summary: 'Execution enforces a 5,000ms statement timeout and 2 MB response budget.',
    steps: [
      { title: '1. Run SQL', detail: '3-way Cartesian product' },
      { title: '2. Guardrail checks', detail: '5s timeout & 500 row cap hit' },
      { title: '3. State preserved', detail: 'Session canceled, pool healthy' },
    ],
    rows: [
      { id: '1', name: 'Ava Patel', salary: '145,000' },
      { id: '2', name: 'Liam Chen', salary: '128,000' },
      { id: '3', name: 'Noah Rivera', salary: '96,000' },
    ],
  },
]

export default function LandingSandbox() {
  const [activeIdx, setActiveIdx] = useState(1)
  const [runPhase, setRunPhase] = useState<RunPhase>('idle')
  const timerRef = useRef<number | null>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })

  const consoleY = useTransform(scrollYProgress, [0, 1], [14, -14])
  const snapshotY = useTransform(scrollYProgress, [0, 1], [22, -18])

  const current = CASES[activeIdx]

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }

  const handleSelectCase = (index: number) => {
    clearTimer()
    setActiveIdx(index)
    setRunPhase('idle')
  }

  const handleSimulateRun = () => {
    clearTimer()
    setRunPhase('running')
    timerRef.current = window.setTimeout(() => {
      setRunPhase('done')
      timerRef.current = null
    }, 400)
  }

  const needleState: NeedleState =
    runPhase === 'running'
      ? 'running'
      : runPhase === 'done'
        ? current.blocked
          ? 'wrong'
          : 'correct'
        : 'idle'

  return (
    <section
      ref={sectionRef}
      className="border-b border-border bg-card/50 px-5 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1160px]">
        <div className="mb-10 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-serif text-[clamp(2rem,3.6vw,3rem)] leading-[1.08] font-normal tracking-[-0.02em] text-text-primary">
              Safe to break things.
            </h2>
            <p className="mt-3 max-w-[54ch] text-[16px] leading-[1.6] text-text-secondary">
              Every query executes inside an isolated PostgreSQL 16 sandbox with statement timeouts, row caps, and automatic rollbacks.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 lg:col-span-5 lg:justify-end">
            {CASES.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectCase(i)}
                className={cn(
                  'relative cursor-pointer rounded-lg px-3.5 py-2 font-mono text-xs font-medium transition-transform active:scale-[0.96]',
                  activeIdx === i
                    ? 'text-text-primary'
                    : 'text-text-secondary hover:bg-subtle hover:text-text-primary'
                )}
              >
                {activeIdx === i && (
                  <motion.span
                    layoutId="sandbox-tab-pill"
                    transition={SPRING}
                    className="absolute inset-0 rounded-lg border border-border-strong bg-elevated"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 3-step horizontal pipeline indicator */}
        <ol
          aria-label="Sandbox execution steps"
          className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-3"
        >
          {current.steps.map((step, i) => {
            const isActive =
              (runPhase === 'idle' && i === 0) ||
              (runPhase === 'running' && i === 1) ||
              (runPhase === 'done' && i === 2)
            const isGuardrail = i === 1
            const showGuardrailTone =
              isGuardrail && (runPhase === 'done' || runPhase === 'running')
            const showPreservedTone = i === 2 && runPhase === 'done'

            return (
              <li
                key={step.title}
                className={cn(
                  'relative flex flex-col justify-between gap-1.5 rounded-xl border bg-card px-4 py-3.5 transition-colors duration-200',
                  showPreservedTone
                    ? current.blocked
                      ? 'border-danger/45 bg-danger-bg/30'
                      : 'border-online/45 bg-online-bg/35'
                    : showGuardrailTone
                      ? current.blocked && runPhase === 'done'
                        ? 'border-danger/45 bg-danger-bg/25'
                        : 'border-brand-border bg-brand-muted/50'
                      : isActive
                        ? 'border-border-strong bg-elevated/70'
                        : 'border-border'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      'font-mono text-xs font-semibold',
                      showPreservedTone
                        ? current.blocked
                          ? 'text-danger'
                          : 'text-online'
                        : isActive
                          ? 'text-text-primary'
                          : 'text-text-secondary'
                    )}
                  >
                    {step.title}
                  </span>
                  {i < 2 && (
                    <ArrowRight
                      size={13}
                      aria-hidden="true"
                      className="hidden shrink-0 text-text-muted md:block"
                    />
                  )}
                  {i === 2 && runPhase === 'done' && (
                    <CheckCircle2
                      size={14}
                      aria-hidden="true"
                      className={cn(
                        'shrink-0',
                        current.blocked ? 'text-danger' : 'text-online'
                      )}
                    />
                  )}
                </div>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={`${current.id}-step-${i}`}
                    initial={{ opacity: 0, transform: 'translateY(3px)' }}
                    animate={{ opacity: 1, transform: 'translateY(0px)' }}
                    exit={{ opacity: 0, transform: 'translateY(-3px)' }}
                    transition={{ duration: 0.14, ease: EASE_OUT }}
                    className="font-mono text-[12px] leading-[1.45] text-text-secondary"
                  >
                    {step.detail}
                  </motion.span>
                </AnimatePresence>
              </li>
            )
          })}
        </ol>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* SQL Console pane */}
          <motion.div
            style={{ y: reduced ? 0 : consoleY }}
            className="flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card lg:col-span-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-subtle/70 px-5 py-3.5 font-mono text-xs">
              <span className="text-text-secondary">sandbox_session.sql</span>
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 font-medium',
                  current.blocked ? 'text-danger' : 'text-online'
                )}
              >
                {current.blocked ? <ShieldAlert size={13} /> : <RotateCcw size={13} />}
                <span>{current.badge}</span>
              </span>
            </div>

            <div className="flex-1 bg-input p-6">
              <AnimatePresence mode="wait">
                <motion.pre
                  key={current.id}
                  initial={{ opacity: 0, transform: 'translateY(4px)' }}
                  animate={{ opacity: 1, transform: 'translateY(0px)' }}
                  exit={{ opacity: 0, transform: 'translateY(-4px)' }}
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                  className="m-0 overflow-x-auto font-mono text-[13.5px] leading-[1.8] text-text-primary"
                >
                  {current.sql}
                </motion.pre>
              </AnimatePresence>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-subtle/40 px-5 py-3.5">
              <div className="flex min-w-0 items-center gap-2.5 text-xs text-text-secondary">
                <Needle state={needleState} size={18} className="shrink-0" />
                <span className="leading-[1.45]">{current.summary}</span>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                <AnimatePresence mode="wait">
                  {runPhase !== 'idle' && (
                    <motion.span
                      key={runPhase}
                      initial={{ opacity: 0, transform: 'translateY(3px)' }}
                      animate={{ opacity: 1, transform: 'translateY(0px)' }}
                      exit={{ opacity: 0, transform: 'translateY(-3px)' }}
                      transition={{ duration: 0.14, ease: EASE_OUT }}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs font-medium tabular-nums',
                        runPhase === 'running'
                          ? 'border-brand-border bg-brand-muted text-brand'
                          : current.blocked
                            ? 'border-danger/40 bg-danger-bg text-danger'
                            : 'border-online/40 bg-online-bg text-online'
                      )}
                    >
                      {runPhase === 'running' ? (
                        'Running…'
                      ) : current.blocked ? (
                        <>
                          <ShieldAlert size={12} />
                          <span>{current.resultLabel}</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={12} />
                          <span>{current.resultLabel}</span>
                        </>
                      )}
                    </motion.span>
                  )}
                </AnimatePresence>

                <button
                  type="button"
                  onClick={handleSimulateRun}
                  disabled={runPhase === 'running'}
                  aria-busy={runPhase === 'running'}
                  className={cn(
                    'inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-elevated px-3.5 py-1.5 font-mono text-xs font-semibold text-text-primary transition-[transform,colors] hover:border-brand-border hover:bg-brand-muted hover:text-brand active:scale-[0.96] disabled:cursor-wait disabled:opacity-75'
                  )}
                >
                  <Play size={12} className="shrink-0" />
                  <span>{runPhase === 'running' ? 'Running…' : 'Simulate run'}</span>
                </button>
              </div>
            </div>
          </motion.div>

          {/* Live table state */}
          <motion.div
            style={{ y: reduced ? 0 : snapshotY }}
            className="flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card lg:col-span-5"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-subtle/70 px-5 py-3.5 font-mono text-xs">
                <span className="text-text-secondary">employees (snapshot)</span>
                <span
                  className={cn(
                    'tabular-nums transition-colors',
                    runPhase === 'done'
                      ? current.blocked
                        ? 'text-danger'
                        : 'text-online'
                      : 'text-text-muted'
                  )}
                >
                  {runPhase === 'done'
                    ? `3 rows intact · ${current.timing}`
                    : '3 rows intact'}
                </span>
              </div>

              <div className="divide-y divide-border-subtle bg-input font-mono text-xs">
                <div className="grid grid-cols-[40px_1fr_auto] gap-3 bg-subtle/30 px-5 py-2.5 text-text-muted">
                  <span>id</span>
                  <span>name</span>
                  <span className="text-right">salary</span>
                </div>
                {current.rows.map((row) => (
                  <div
                    key={row.id}
                    className={cn(
                      'grid grid-cols-[40px_1fr_auto] gap-3 px-5 py-3 tabular-nums transition-colors',
                      row.changed
                        ? runPhase === 'done'
                          ? 'bg-online-bg text-online'
                          : 'bg-online-bg/50 text-online'
                        : 'text-text-primary'
                    )}
                  >
                    <span className="text-text-muted">{row.id}</span>
                    <span>{row.name}</span>
                    <span className="text-right">{row.salary}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-border bg-subtle/40 px-5 py-3 font-mono text-xs text-text-muted">
              <span>Isolation level</span>
              <span className="text-text-secondary">
                {current.blocked ? 'Pre-commit guard' : 'READ COMMITTED + ROLLBACK'}
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
