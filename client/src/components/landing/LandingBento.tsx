import { useRef, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import { CheckCircle2, AlertCircle, Copy, Check, Terminal } from 'lucide-react'
import Needle from '@/components/mascot/Needle'
import { cn } from '@/lib/cn'

const SPRING = { type: 'spring' as const, stiffness: 420, damping: 32, mass: 0.7 }
const EASE_OUT = [0.23, 1, 0.32, 1] as const

const JUDGE_STATES = [
  {
    id: 'match',
    label: 'Match',
    ok: true,
    code: 'match',
    message: '3 rows, 2 columns match exactly.',
    rows: [
      { col1: 'Engineering', col2: '142500.00', diff: false },
      { col1: 'Product', col2: '118000.00', diff: false },
      { col1: 'Design', col2: '94000.00', diff: false },
    ],
  },
  {
    id: 'row_count_mismatch',
    label: 'Row count',
    ok: false,
    code: 'row_count_mismatch',
    message: 'Expected 3 rows, got 4.',
    rows: [
      { col1: 'Engineering', col2: '142500.00', diff: false },
      { col1: 'Product', col2: '118000.00', diff: false },
      { col1: 'Design', col2: '94000.00', diff: false },
      { col1: 'Interns', col2: '42000.00', diff: true },
    ],
  },
  {
    id: 'order_mismatch',
    label: 'Sort order',
    ok: false,
    code: 'order_mismatch',
    message: 'Values match, row order differs.',
    rows: [
      { col1: 'Design', col2: '94000.00', diff: true },
      { col1: 'Engineering', col2: '142500.00', diff: true },
      { col1: 'Product', col2: '118000.00', diff: false },
    ],
  },
  {
    id: 'column_count_mismatch',
    label: 'Columns',
    ok: false,
    code: 'column_count_mismatch',
    message: 'Expected 2 columns, got 3.',
    rows: [
      { col1: 'Engineering', col2: '142500.00 · extra id', diff: true },
      { col1: 'Product', col2: '118000.00 · extra id', diff: true },
    ],
  },
]

const AGENT_STEPS = [
  { node: 'judge', action: 'Compare output against reference', out: 'verdict: wrong_filter' },
  { node: 'classify_error', action: 'Identify mistake class', out: 'aggregate_in_where' },
  { node: 'pick_level', action: 'Select hint depth', out: 'level: 1 of 3' },
  { node: 'generate_hint', action: 'Draft focused nudge', out: 'no reference SQL' },
  { node: 'leak_guard', action: 'Block answer leaks', out: 'passed' },
]

const HINT_LEVELS = [
  { level: '1', text: 'Check which clause filters groups after GROUP BY finishes.' },
  { level: '2', text: 'WHERE filters rows before grouping. HAVING filters groups after.' },
  { level: '3', text: 'Put GROUP BY department first, then HAVING AVG(salary) > 65000.' },
]

const PLAN_MODES = [
  {
    id: 'seq',
    label: 'Seq Scan',
    totalCost: '42.50',
    startupCost: '0.00',
    planRows: '1240',
    planWidth: '64 B',
    ratio: 0.85,
    nodeTypes: ['Seq Scan', 'HashAggregate'],
    tone: 'warning' as const,
  },
  {
    id: 'index',
    label: 'Index Scan',
    totalCost: '8.40',
    startupCost: '0.28',
    planRows: '120',
    planWidth: '64 B',
    ratio: 0.2,
    nodeTypes: ['Index Scan', 'Sort'],
    tone: 'online' as const,
  },
]

const MCP_TOOLS = [
  { name: 'list_challenges', role: 'List & filter 39 problems' },
  { name: 'get_schema', role: 'Tables, types & sample rows' },
  { name: 'run_sandbox_query', role: 'Run SQL in PostgreSQL 16' },
  { name: 'evaluate_submission', role: 'Judge vs hidden reference' },
  { name: 'request_guidance', role: 'Leak-guarded hints (1–3)' },
]

const MCP_CONFIG = `{
  "mcpServers": {
    "sql-compass": {
      "command": "node",
      "args": ["backend/dist/mcp/cli.js"]
    }
  }
}`

function SpotlightCard({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [spot, setSpot] = useState({ x: 0, y: 0, on: false })

  return (
    <div
      ref={ref}
      onMouseMove={(e) => {
        const rect = ref.current?.getBoundingClientRect()
        if (!rect) return
        setSpot({ x: e.clientX - rect.left, y: e.clientY - rect.top, on: true })
      }}
      onMouseLeave={() => setSpot((s) => ({ ...s, on: false }))}
      className={cn(
        'relative overflow-hidden rounded-2xl border border-border bg-card p-7 transition-colors duration-150 hover:border-border-strong',
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: spot.on ? 1 : 0,
          background: `radial-gradient(320px circle at ${spot.x}px ${spot.y}px, var(--brand-light), transparent 72%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  )
}

export default function LandingBento() {
  const [judgeIdx, setJudgeIdx] = useState(1)
  const [stepIdx, setStepIdx] = useState(4)
  const [hintIdx, setHintIdx] = useState(0)
  const [planIdx, setPlanIdx] = useState(1)
  const [copiedMcp, setCopiedMcp] = useState(false)

  const sectionRef = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })

  const leftColY = useTransform(scrollYProgress, [0, 1], [12, -12])
  const rightColY = useTransform(scrollYProgress, [0, 1], [-10, 16])

  const currentJudge = JUDGE_STATES[judgeIdx]
  const currentPlan = PLAN_MODES[planIdx]

  const handleCopyMcp = () => {
    navigator.clipboard?.writeText(MCP_CONFIG).catch(() => {})
    setCopiedMcp(true)
    window.setTimeout(() => setCopiedMcp(false), 1600)
  }

  return (
    <section
      ref={sectionRef}
      className="border-b border-border bg-canvas px-5 py-24 sm:py-28"
    >
      <div className="mx-auto max-w-[1160px]">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-[clamp(2rem,3.6vw,3rem)] leading-[1.08] font-normal tracking-[-0.02em] text-text-primary">
              Inside every run
            </h2>
            <p className="mt-2.5 max-w-[56ch] text-[16px] leading-[1.6] text-text-secondary">
              Click any state below to inspect what the judge, planner, hint graph, and MCP server actually do.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left column: Judge + Hint Agent */}
          <motion.div
            style={{ y: reduced ? 0 : leftColY }}
            className="flex flex-col gap-6 lg:col-span-7"
          >
            {/* A: Judge diff */}
            <SpotlightCard>
              <div className="flex h-full flex-col justify-between gap-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="font-mono text-[11px] font-medium tracking-[0.06em] text-text-muted uppercase">
                      Verification
                    </p>
                    <h3 className="mt-1 font-display text-[17px] font-semibold tracking-[-0.01em] text-text-primary">
                      Deterministic verdict judge
                    </h3>
                  </div>
                  <span className="rounded-md border border-border bg-subtle/60 px-2 py-0.5 font-mono text-xs text-text-muted">
                    judgeService.ts
                  </span>
                </div>

                <div className="flex flex-wrap gap-1 border-b border-border pb-2.5">
                  {JUDGE_STATES.map((st, i) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setJudgeIdx(i)}
                      className={cn(
                        'relative cursor-pointer rounded-md px-2.5 py-1.5 font-mono text-xs font-medium transition-[color,transform] active:scale-[0.96]',
                        judgeIdx === i
                          ? st.ok
                            ? 'text-online'
                            : 'text-danger'
                          : 'text-text-secondary hover:bg-subtle/60 hover:text-text-primary'
                      )}
                    >
                      {st.label}
                      {judgeIdx === i && (
                        <motion.span
                          layoutId="judge-underline"
                          transition={SPRING}
                          className={cn(
                            'absolute inset-x-0 -bottom-2.5 h-[2px]',
                            st.ok ? 'bg-online' : 'bg-danger'
                          )}
                        />
                      )}
                    </button>
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentJudge.id}
                    initial={{ opacity: 0, transform: 'translateY(4px)' }}
                    animate={{ opacity: 1, transform: 'translateY(0px)' }}
                    exit={{ opacity: 0, transform: 'translateY(-4px)' }}
                    transition={{ duration: 0.16, ease: EASE_OUT }}
                    className="space-y-3"
                  >
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                      {currentJudge.ok ? (
                        <CheckCircle2 size={15} className="shrink-0 text-online" />
                      ) : (
                        <AlertCircle size={15} className="shrink-0 text-danger" />
                      )}
                      <span
                        className={cn(
                          'font-semibold',
                          currentJudge.ok ? 'text-online' : 'text-danger'
                        )}
                      >
                        {currentJudge.code}
                      </span>
                      <span className="text-text-secondary">{currentJudge.message}</span>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-border bg-input font-mono text-xs">
                      <div className="grid grid-cols-2 border-b border-border bg-subtle px-4 py-2 text-text-muted">
                        <span>department</span>
                        <span className="text-right">avg_salary</span>
                      </div>
                      {currentJudge.rows.map((r) => (
                        <div
                          key={r.col1}
                          className={cn(
                            'grid grid-cols-2 border-b border-border-subtle px-4 py-2 last:border-b-0 tabular-nums',
                            r.diff ? 'bg-danger-bg text-danger' : 'text-text-primary'
                          )}
                        >
                          <span>{r.col1}</span>
                          <span className="text-right">{r.col2}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </SpotlightCard>

            {/* C: Hint agent process trace */}
            <SpotlightCard>
              <div className="flex h-full flex-col justify-between gap-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="font-mono text-[11px] font-medium tracking-[0.06em] text-text-muted uppercase">
                      Guidance pipeline
                    </p>
                    <h3 className="mt-1 font-display text-[17px] font-semibold tracking-[-0.01em] text-text-primary">
                      Hint agent trace
                    </h3>
                  </div>
                  <span className="rounded-md border border-border bg-subtle/60 px-2 py-0.5 font-mono text-xs text-text-muted">
                    hintGraph.ts
                  </span>
                </div>

                <div className="divide-y divide-border-subtle overflow-hidden rounded-xl border border-border bg-input">
                  {AGENT_STEPS.map((s, i) => {
                    const active = i === stepIdx
                    return (
                      <button
                        key={s.node}
                        type="button"
                        onClick={() => setStepIdx(i)}
                        className={cn(
                          'flex w-full cursor-pointer flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2.5 text-left font-mono text-xs transition-[background-color,color,transform] active:scale-[0.99]',
                          active
                            ? 'bg-brand-muted text-text-primary'
                            : 'text-text-secondary hover:bg-subtle/60 hover:text-text-primary'
                        )}
                      >
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                          <span
                            className={cn(
                              'w-4 shrink-0 tabular-nums',
                              active ? 'font-semibold text-brand' : 'text-text-muted'
                            )}
                          >
                            {i + 1}
                          </span>
                          <span className={cn('font-semibold', active && 'text-brand')}>
                            {s.node}
                          </span>
                          <span className="text-text-muted">{s.action}</span>
                        </div>
                        <span className="shrink-0 text-text-secondary">{s.out}</span>
                      </button>
                    )
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-subtle/60 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Needle
                      state={hintIdx === 2 ? 'correct' : 'idle'}
                      size={18}
                      className="shrink-0"
                    />
                    <span className="font-mono text-xs leading-[1.5] text-text-primary">
                      {HINT_LEVELS[hintIdx].text}
                    </span>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    {HINT_LEVELS.map((h, i) => (
                      <button
                        key={h.level}
                        type="button"
                        onClick={() => setHintIdx(i)}
                        aria-label={`Hint level ${h.level}`}
                        className={cn(
                          'h-7 w-7 cursor-pointer rounded-md border font-mono text-xs font-semibold transition-[border-color,background-color,color,transform] active:scale-[0.93]',
                          hintIdx === i
                            ? 'border-brand-border bg-brand-muted text-brand'
                            : 'border-border bg-card text-text-secondary hover:border-border-strong hover:text-text-primary'
                        )}
                      >
                        {h.level}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </motion.div>

          {/* Right column: EXPLAIN Plan + MCP Server */}
          <motion.div
            style={{ y: reduced ? 0 : rightColY }}
            className="flex flex-col gap-6 lg:col-span-5"
          >
            {/* B: EXPLAIN plan cost */}
            <SpotlightCard>
              <div className="flex h-full flex-col justify-between gap-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="font-mono text-[11px] font-medium tracking-[0.06em] text-text-muted uppercase">
                      Planner telemetry
                    </p>
                    <h3 className="mt-1 font-display text-[17px] font-semibold tracking-[-0.01em] text-text-primary">
                      EXPLAIN plan metrics
                    </h3>
                  </div>
                  <span className="rounded-md border border-border bg-subtle/60 px-2 py-0.5 font-mono text-xs text-text-muted">
                    executionService.ts
                  </span>
                </div>

                <div className="flex gap-1 border-b border-border pb-2.5">
                  {PLAN_MODES.map((mode, i) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setPlanIdx(i)}
                      className={cn(
                        'relative cursor-pointer rounded-md px-2.5 py-1.5 font-mono text-xs font-medium transition-[color,transform] active:scale-[0.96]',
                        planIdx === i
                          ? 'text-text-primary'
                          : 'text-text-secondary hover:bg-subtle/60 hover:text-text-primary'
                      )}
                    >
                      {mode.label}
                      {planIdx === i && (
                        <motion.span
                          layoutId="plan-underline"
                          transition={SPRING}
                          className="absolute inset-x-0 -bottom-2.5 h-[2px] bg-brand"
                        />
                      )}
                    </button>
                  ))}
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between font-mono text-xs">
                      <span className="text-text-secondary">totalCost</span>
                      <span
                        className={cn(
                          'font-semibold tabular-nums',
                          currentPlan.tone === 'online' ? 'text-online' : 'text-warning'
                        )}
                      >
                        {currentPlan.totalCost}
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-sm bg-subtle">
                      <motion.div
                        animate={{ scaleX: currentPlan.ratio }}
                        transition={{ duration: 0.26, ease: EASE_OUT }}
                        className={cn(
                          'h-full w-full origin-left',
                          currentPlan.tone === 'online' ? 'bg-online' : 'bg-warning'
                        )}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 divide-x divide-border rounded-xl border border-border bg-input font-mono text-xs">
                    <div className="p-3">
                      <div className="text-text-muted">startup</div>
                      <div className="mt-1 font-semibold text-text-primary tabular-nums">
                        {currentPlan.startupCost}
                      </div>
                    </div>
                    <div className="p-3">
                      <div className="text-text-muted">rows</div>
                      <div className="mt-1 font-semibold text-text-primary tabular-nums">
                        {currentPlan.planRows}
                      </div>
                    </div>
                    <div className="p-3">
                      <div className="text-text-muted">width</div>
                      <div className="mt-1 font-semibold text-text-primary tabular-nums">
                        {currentPlan.planWidth}
                      </div>
                    </div>
                  </div>

                  <div className="font-mono text-xs text-text-secondary">
                    Nodes: {currentPlan.nodeTypes.join(' → ')}
                  </div>
                </div>
              </div>
            </SpotlightCard>

            {/* D: MCP server */}
            <SpotlightCard>
              <div id="mcp" className="flex h-full flex-col justify-between gap-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] font-medium tracking-[0.06em] text-text-muted uppercase">
                      Tool protocol
                    </p>
                    <h3 className="mt-1 flex items-center gap-2 font-display text-[17px] font-semibold tracking-[-0.01em] text-text-primary">
                      <Terminal size={15} className="shrink-0 text-brand" />
                      <span>MCP server</span>
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyMcp}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-elevated px-3 py-1.5 font-mono text-xs text-text-secondary transition-[border-color,color,background-color,transform] hover:border-brand-border hover:text-text-primary active:scale-[0.95]"
                  >
                    {copiedMcp ? (
                      <>
                        <Check size={12} className="text-online" />
                        <span className="text-online">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={12} />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="divide-y divide-border-subtle overflow-hidden rounded-xl border border-border bg-input">
                  {MCP_TOOLS.map((tool) => (
                    <div
                      key={tool.name}
                      className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 px-3.5 py-2 font-mono text-xs"
                    >
                      <span className="shrink-0 font-medium text-brand">{tool.name}</span>
                      <span className="text-right text-text-muted">{tool.role}</span>
                    </div>
                  ))}
                </div>

                <pre className="overflow-x-auto rounded-xl border border-border bg-input p-3.5 font-mono text-xs leading-relaxed text-text-primary">
                  {MCP_CONFIG}
                </pre>
              </div>
            </SpotlightCard>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
