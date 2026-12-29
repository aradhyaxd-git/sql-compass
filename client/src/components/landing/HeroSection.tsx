import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Play,
  CheckCircle2,
  ShieldCheck,
  HelpCircle,
  GitBranch,
  CircleDot,
  ChevronRight,
  Lock,
} from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { useAuth } from '@/context/AuthContext'
import GradientASCII from '@/components/ui/GradientASCII'
import LatticeLoader from '@/components/ui/LatticeLoader'
import { EASE_OUT, DURATION } from '@/lib/motion'

type DemoChallengeId = 'revenue' | 'retention' | 'rollback'

interface DemoChallenge {
  id: DemoChallengeId
  sidebarLabel: string
  category: string
  title: string
  prompt: string
  difficulty: 'Foundations' | 'Intermediate' | 'Advanced'
  sql: { text: string; kind?: 'kw' | 'str' | 'fn' | 'num' }[][]
  columns: string[]
  rows: (string | number)[][]
  checks: string[]
  hint: string
}

const DEMO_CHALLENGES: DemoChallenge[] = [
  {
    id: 'revenue',
    sidebarLabel: 'Quarterly revenue',
    category: 'Aggregations',
    title: 'Revenue by quarter',
    prompt: 'Return each quarter and total order revenue sorted chronologically.',
    difficulty: 'Foundations',
    sql: [
      [
        { text: 'SELECT ', kind: 'kw' },
        { text: 'DATE_TRUNC', kind: 'fn' },
        { text: '(' },
        { text: "'quarter'", kind: 'str' },
        { text: ', order_date) ' },
        { text: 'AS ', kind: 'kw' },
        { text: 'quarter,' },
      ],
      [
        { text: '  ' },
        { text: 'SUM', kind: 'fn' },
        { text: '(total_amount) ' },
        { text: 'AS ', kind: 'kw' },
        { text: 'revenue,' },
      ],
      [
        { text: '  ' },
        { text: 'COUNT', kind: 'fn' },
        { text: '(*) ' },
        { text: 'AS ', kind: 'kw' },
        { text: 'orders' },
      ],
      [
        { text: 'FROM ', kind: 'kw' },
        { text: 'orders' },
      ],
      [
        { text: 'GROUP BY ', kind: 'kw' },
        { text: '1 ', kind: 'num' },
        { text: 'ORDER BY ', kind: 'kw' },
        { text: '1', kind: 'num' },
        { text: ';' },
      ],
    ],
    columns: ['quarter', 'revenue', 'orders'],
    rows: [
      ['2025-Q1', '142,840', 342],
      ['2025-Q2', '189,220', 451],
      ['2025-Q3', '203,770', 489],
    ],
    checks: ['AST validated', '3 columns matched', 'Row order verified'],
    hint: 'Group by the truncated date expression rather than the raw order_date column.',
  },
  {
    id: 'retention',
    sidebarLabel: 'Salary rank',
    category: 'Window functions',
    title: 'Top earners per department',
    prompt: 'Rank employees inside each department using DENSE_RANK without dropping ties.',
    difficulty: 'Advanced',
    sql: [
      [
        { text: 'SELECT ', kind: 'kw' },
        { text: 'name, department, salary,' },
      ],
      [
        { text: '  ' },
        { text: 'DENSE_RANK', kind: 'fn' },
        { text: '() ' },
        { text: 'OVER ', kind: 'kw' },
        { text: '(' },
      ],
      [
        { text: '    ' },
        { text: 'PARTITION BY ', kind: 'kw' },
        { text: 'department ' },
        { text: 'ORDER BY ', kind: 'kw' },
        { text: 'salary ' },
        { text: 'DESC', kind: 'kw' },
      ],
      [
        { text: '  ) ' },
        { text: 'AS ', kind: 'kw' },
        { text: 'dept_rank' },
      ],
      [
        { text: 'FROM ', kind: 'kw' },
        { text: 'employees;' },
      ],
    ],
    columns: ['name', 'department', 'salary', 'dept_rank'],
    rows: [
      ['Maya Patel', 'Platform', '168,000', 1],
      ['Daniel Cho', 'Platform', '154,000', 2],
      ['Elena Ruiz', 'Data', '162,000', 1],
    ],
    checks: ['AST validated', 'Ties preserved', '4 columns matched'],
    hint: 'Unlike RANK(), DENSE_RANK() does not leave gaps after tied salaries.',
  },
  {
    id: 'rollback',
    sidebarLabel: 'Archive orders',
    category: 'DML & RETURNING',
    title: 'Delete with RETURNING',
    prompt: 'Preview deleted archived orders inside an isolated BEGIN … ROLLBACK transaction.',
    difficulty: 'Intermediate',
    sql: [
      [
        { text: 'DELETE FROM ', kind: 'kw' },
        { text: 'orders' },
      ],
      [
        { text: 'WHERE ', kind: 'kw' },
        { text: 'status = ' },
        { text: "'cancelled'", kind: 'str' },
      ],
      [
        { text: '  AND ', kind: 'kw' },
        { text: 'created_at < ' },
        { text: "'2024-01-01'", kind: 'str' },
      ],
      [
        { text: 'RETURNING ', kind: 'kw' },
        { text: 'id, customer_id, total_amount;' },
      ],
    ],
    columns: ['id', 'customer_id', 'total_amount'],
    rows: [
      [1041, 88, '310.00'],
      [1092, 114, '125.00'],
    ],
    checks: ['Rolled back cleanly', 'Shared DB untouched', 'RETURNING matched'],
    hint: 'Write statements execute inside ephemeral transactions so you can inspect RETURNING safely.',
  },
]

export default function HeroSection() {
  const { theme } = useTheme()
  const { isSignedIn } = useAuth()
  const [selectedId, setSelectedId] = useState<DemoChallengeId>('revenue')
  const [runState, setRunState] = useState<'done' | 'working'>('done')
  const [showHint, setShowHint] = useState(false)

  const active = DEMO_CHALLENGES.find((c) => c.id === selectedId) ?? DEMO_CHALLENGES[0]

  const triggerRun = (nextId?: DemoChallengeId) => {
    if (nextId) {
      setSelectedId(nextId)
      setShowHint(false)
    }
    setRunState('working')
    setTimeout(() => setRunState('done'), 420)
  }

  return (
    <section className="relative overflow-hidden bg-canvas px-4 pt-14 pb-20 sm:px-6 sm:pt-20 sm:pb-24">
      <div className="mx-auto max-w-[1180px] text-center">
        <h1 className="mx-auto max-w-[16ch] text-[clamp(2.35rem,5.4vw,4rem)] leading-[1.06] font-semibold tracking-[-0.042em] text-text-primary">
          The SQL workspace that checks every step.
        </h1>
        <p className="mx-auto mt-5 max-w-[54ch] text-[17px] leading-[1.55] text-text-muted">
          Practice <strong className="font-medium text-text-primary">39 interview challenges</strong> in an AST-validated PostgreSQL sandbox, compare results deterministically, and unlock progressive hints without spoiling the answer.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to={isSignedIn ? '/dashboard' : '/auth/register'}
            className="inline-flex h-11 items-center rounded-lg bg-cta px-6 text-[14px] font-medium text-cta-fg shadow-sm transition-[background-color,transform] duration-[120ms] hover:bg-cta-hover active:scale-[0.98]"
          >
            Start practising
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex h-11 items-center rounded-lg border border-border-strong bg-card px-5 text-[14px] font-medium text-text-primary transition-[background-color] duration-[120ms] hover:bg-subtle"
          >
            Browse 39 challenges
          </Link>
        </div>

        {/* Playfield-style floating app window over luminous atmospheric aura + subtle teal ASCII */}
        <div className="relative mx-auto mt-14 max-w-[1040px]">
          <div className="hero-aura pointer-events-none absolute -inset-x-6 -inset-y-6 rounded-[40px] opacity-90" aria-hidden="true" />
          <div className="pointer-events-none absolute -inset-x-4 -inset-y-4 overflow-hidden rounded-[28px] opacity-40" aria-hidden="true">
            <GradientASCII
              lightMode={theme === 'light'}
              colors={
                theme === 'light'
                  ? ['#fff7ed', '#fed7aa', '#5eead4', '#0f766e']
                  : ['#1c1917', '#0f766e', '#14b8a6', '#5eead4']
              }
              shape="horizon"
              characters=" ·=+xX"
              cellSize={22}
              density={0.42}
              glyphOpacity={0.35}
              gradientOpacity={0.22}
              glow={0}
              grain={0}
              flicker={0.05}
              flow={0.3}
              speed={0.22}
              mouseInteraction={false}
              clickEffect="none"
              intro={false}
            />
          </div>

          <div className="window-elevated relative overflow-hidden rounded-2xl bg-card text-left">
            {/* Top window bar */}
            <div className="flex h-10 items-center justify-between border-b border-border bg-subtle/80 px-4 text-xs">
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
                  <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
                  <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
                </div>
                <span className="ml-2 font-medium text-text-secondary">SQL Compass</span>
              </div>
              <div className="flex items-center gap-2 font-mono text-xs text-text-muted">
                <Lock size={12} className="text-online" />
                <span>AST-validated sandbox preview</span>
              </div>
            </div>

            {/* Inside workspace: Left mini sidebar + Right active solve */}
            <div className="grid grid-cols-1 md:grid-cols-[240px_1fr]">
              {/* Sidebar */}
              <aside className="border-b border-border bg-panel p-3 md:border-r md:border-b-0">
                <div className="px-2 pb-2 text-xs font-medium text-text-muted">Interactive demos</div>
                <div className="flex flex-col gap-1">
                  {DEMO_CHALLENGES.map((item) => {
                    const isSelected = item.id === active.id
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => triggerRun(item.id)}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13px] transition-[background-color,color] duration-[120ms] ${
                          isSelected
                            ? 'bg-elevated font-medium text-text-primary'
                            : 'text-text-secondary hover:bg-subtle hover:text-text-primary'
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <CircleDot
                            size={13}
                            className={isSelected ? 'shrink-0 text-brand' : 'shrink-0 text-text-subtle'}
                          />
                          <span className="truncate">{item.sidebarLabel}</span>
                        </span>
                        <ChevronRight size={13} className="shrink-0 text-text-subtle" />
                      </button>
                    )
                  })}
                </div>

                <div className="mt-5 border-t border-border pt-3.5 px-2">
                  <div className="mb-2 text-xs font-medium text-text-muted">Curriculum</div>
                  <div className="flex flex-col gap-1.5 text-xs text-text-secondary">
                    <div className="flex items-center justify-between">
                      <span>Core &amp; Joins</span>
                      <span className="font-mono text-text-muted">Foundations</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>CTEs &amp; Windows</span>
                      <span className="font-mono text-text-muted">Advanced</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Write rollback</span>
                      <span className="font-mono text-text-muted">DML</span>
                    </div>
                  </div>
                </div>
              </aside>

              {/* Main interactive pane */}
              <div className="flex flex-col bg-card">
                <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-text-primary">{active.title}</div>
                    <div className="text-xs text-text-muted">{active.prompt}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerRun()}
                    className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-cta px-3 text-xs font-medium text-cta-fg transition-[background-color,transform] duration-[120ms] hover:bg-cta-hover active:scale-[0.98]"
                  >
                    <Play size={11} fill="currentColor" />
                    <span>Run</span>
                    <kbd className="rounded bg-white/20 px-1 font-mono text-xs leading-tight dark:bg-black/15">⌘↵</kbd>
                  </button>
                </div>

                {/* Syntax-highlighted code block */}
                <div className="border-b border-border bg-subtle/40 px-5 py-4 font-mono text-[13px] leading-[1.68]">
                  {active.sql.map((line, i) => (
                    <div key={i} className="flex gap-4">
                      <span className="w-4 shrink-0 select-none text-right text-text-subtle">
                        {i + 1}
                      </span>
                      <span className="whitespace-pre-wrap">
                        {line.map((tok, j) => (
                          <span
                            key={j}
                            className={
                              tok.kind === 'kw'
                                ? 'font-medium text-brand'
                                : tok.kind === 'str'
                                  ? 'text-online'
                                  : tok.kind === 'fn'
                                    ? 'font-medium text-warning'
                                    : tok.kind === 'num'
                                      ? 'text-danger'
                                      : 'text-text-primary'
                            }
                          >
                            {tok.text}
                          </span>
                        ))}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Output table */}
                <div className="overflow-x-auto border-b border-border">
                  <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
                    <thead>
                      <tr className="border-b border-border bg-subtle/60 text-text-muted">
                        {active.columns.map((col) => (
                          <th key={col} className="px-5 py-2 font-medium">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {active.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="px-5 py-2.5 text-text-primary">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Checks + Hint toggle bar (Playfield approval footer energy) */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-xs">
                  <div className="flex flex-wrap items-center gap-3">
                    <LatticeLoader
                      status={runState}
                      label="Validating query"
                      doneLabel="Verified"
                      errorLabel="Failed"
                      pattern="orbit"
                      grid={3}
                      shape="round"
                      fontSize={12}
                      cellSize={4}
                      showTimer={false}
                    />
                    <span className="hidden items-center gap-1 text-text-muted sm:inline-flex">
                      <CheckCircle2 size={13} className="text-online" />
                      {active.checks[1]}
                    </span>
                    <span className="hidden items-center gap-1 text-text-muted md:inline-flex">
                      <ShieldCheck size={13} className="text-online" />
                      {active.checks[0]}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-subtle px-2.5 py-1 text-xs font-medium text-text-secondary transition-[color,border-color] duration-[120ms] hover:border-brand hover:text-text-primary"
                  >
                    <HelpCircle size={13} className="text-brand" />
                    <span>{showHint ? 'Hide hint' : 'Hint 1 of 3'}</span>
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {showHint && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: DURATION.base, ease: EASE_OUT }}
                      className="overflow-hidden border-t border-border bg-brand-light/60"
                    >
                      <div className="flex items-start gap-2.5 px-5 py-3 text-[13px] text-text-primary">
                        <GitBranch size={14} className="mt-0.5 shrink-0 text-brand" />
                        <span>{active.hint}</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
