import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShieldAlert, RotateCcw, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/cn'

const SPRING = { type: 'spring' as const, stiffness: 420, damping: 32, mass: 0.7 }
const EASE_OUT = [0.23, 1, 0.32, 1] as const

interface SandboxCase {
  id: string
  label: string
  sql: string
  blocked: boolean
  badge: string
  summary: string
  rows: { id: string; name: string; salary: string; changed?: boolean }[]
}

const CASES: SandboxCase[] = [
  {
    id: 'drop',
    label: 'DROP TABLE',
    sql: 'DROP TABLE employees;',
    blocked: true,
    badge: 'Blocked by sanitizer',
    summary: 'Destructive DDL statements are rejected before reaching PostgreSQL.',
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
    summary: 'Write exercises run inside ephemeral transactions and restore original rows.',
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
    summary: 'Execution enforces a 5,000ms statement timeout and 2 MB response budget.',
    rows: [
      { id: '1', name: 'Ava Patel', salary: '145,000' },
      { id: '2', name: 'Liam Chen', salary: '128,000' },
      { id: '3', name: 'Noah Rivera', salary: '96,000' },
    ],
  },
]

export default function LandingSandbox() {
  const [activeIdx, setActiveIdx] = useState(1)
  const current = CASES[activeIdx]

  return (
    <section className="border-b border-border bg-card/50 px-5 py-24 sm:py-32">
      <div className="mx-auto max-w-[1160px]">
        <div className="mb-12 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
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
                onClick={() => setActiveIdx(i)}
                className={cn(
                  'relative cursor-pointer rounded-lg px-3.5 py-2 font-mono text-xs font-medium transition-colors active:scale-[0.96]',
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

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* SQL Console pane */}
          <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card lg:col-span-7">
            <div className="flex items-center justify-between border-b border-border bg-subtle/70 px-5 py-3.5 font-mono text-xs">
              <span className="text-text-secondary">sandbox_session.sql</span>
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 font-medium',
                  current.blocked ? 'text-danger' : 'text-online'
                )}
              >
                {current.blocked ? <ShieldAlert size={13} /> : <RotateCcw size={13} />}
                {current.badge}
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

            <div className="flex items-center gap-2.5 border-t border-border bg-subtle/40 px-5 py-3.5 text-xs text-text-secondary">
              {current.blocked ? (
                <ShieldAlert size={15} className="shrink-0 text-danger" />
              ) : (
                <CheckCircle2 size={15} className="shrink-0 text-online" />
              )}
              <span>{current.summary}</span>
            </div>
          </div>

          {/* Live table state */}
          <div className="overflow-hidden rounded-2xl border border-border bg-card lg:col-span-5">
            <div className="flex items-center justify-between border-b border-border bg-subtle/70 px-5 py-3.5 font-mono text-xs">
              <span className="text-text-secondary">employees (snapshot)</span>
              <span className="text-text-muted tabular-nums">3 rows intact</span>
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
                    row.changed ? 'bg-online-bg/50 text-online' : 'text-text-primary'
                  )}
                >
                  <span className="text-text-muted">{row.id}</span>
                  <span>{row.name}</span>
                  <span className="text-right">{row.salary}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
