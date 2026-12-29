import { useEffect, useRef, useState } from 'react'
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion'
import { CheckCircle2, AlertCircle, Copy, Check, Terminal, ShieldCheck, ArrowRight } from 'lucide-react'
import Needle from '@/components/mascot/Needle'
import ThoughtLine from '@/components/ui/ThoughtLine'
import { cn } from '@/lib/cn'

const SPRING = { type: 'spring' as const, stiffness: 420, damping: 32, mass: 0.7 }
const TILT_SPRING = { stiffness: 260, damping: 24, mass: 0.5 }
const EASE_OUT = [0.23, 1, 0.32, 1] as const

const JUDGE_STATES = [
  {
    id: 'match',
    label: 'Exact match',
    ok: true,
    code: 'PASS',
    summary: '3 of 3 rows match expected values and order.',
    rows: [
      { col1: 'Engineering', col2: '142,500.00', diff: false, note: 'OK' },
      { col1: 'Product', col2: '118,000.00', diff: false, note: 'OK' },
      { col1: 'Design', col2: '94,000.00', diff: false, note: 'OK' },
    ],
  },
  {
    id: 'row_count_mismatch',
    label: 'Extra row',
    ok: false,
    code: 'ROW COUNT',
    summary: 'Expected 3 rows, received 4. Check your WHERE or HAVING filter.',
    rows: [
      { col1: 'Engineering', col2: '142,500.00', diff: false, note: 'OK' },
      { col1: 'Product', col2: '118,000.00', diff: false, note: 'OK' },
      { col1: 'Design', col2: '94,000.00', diff: false, note: 'OK' },
      { col1: 'Interns', col2: '42,000.00', diff: true, note: 'Unexpected' },
    ],
  },
  {
    id: 'order_mismatch',
    label: 'Wrong order',
    ok: false,
    code: 'ORDER',
    summary: 'All values are right, but sorting does not match the prompt.',
    rows: [
      { col1: 'Design', col2: '94,000.00', diff: true, note: 'Row 1 ≠ 3' },
      { col1: 'Engineering', col2: '142,500.00', diff: true, note: 'Row 2 ≠ 1' },
      { col1: 'Product', col2: '118,000.00', diff: false, note: 'OK' },
    ],
  },
  {
    id: 'column_count_mismatch',
    label: 'Extra column',
    ok: false,
    code: 'COLUMNS',
    summary: 'Expected 2 columns (department, avg_salary), got 3.',
    rows: [
      { col1: 'Engineering', col2: '142,500.00', diff: true, note: '+ id' },
      { col1: 'Product', col2: '118,000.00', diff: true, note: '+ id' },
      { col1: 'Design', col2: '94,000.00', diff: true, note: '+ id' },
    ],
  },
]

const AGENT_STEPS = [
  { node: 'Judge', detail: 'Checks your output rows against the expected result', status: 'wrong filter' },
  { node: 'Classify', detail: 'Spots why it failed without guessing randomly', status: 'aggregate in WHERE' },
  { node: 'Level', detail: 'Picks the lightest hint that unblocks your next try', status: 'level 1 of 3' },
  { node: 'Draft', detail: 'Writes a concise nudge focused on one SQL concept', status: 'no answer SQL' },
  { node: 'Leak guard', detail: 'Verifies the hint never exposes the solution query', status: 'verified safe' },
]

const HINT_LEVELS = [
  { level: '1', label: 'Nudge', text: 'Check which clause filters groups after GROUP BY finishes.' },
  { level: '2', label: 'Concept', text: 'WHERE filters individual rows before grouping. HAVING filters groups after.' },
  { level: '3', label: 'Structure', text: 'Group by department first, then apply HAVING AVG(salary) > 65000.' },
]

const PLAN_MODES = [
  {
    id: 'seq',
    label: 'Table scan',
    totalCost: '42.50',
    startupCost: '0.00',
    planRows: '1,240',
    planWidth: '64 B',
    ratio: 0.88,
    nodeTypes: ['Seq Scan', 'HashAggregate'],
    tone: 'warning' as const,
    note: 'Reads every row on disk before filtering.',
  },
  {
    id: 'index',
    label: 'Index scan',
    totalCost: '8.40',
    startupCost: '0.28',
    planRows: '120',
    planWidth: '64 B',
    ratio: 0.18,
    nodeTypes: ['Index Scan', 'Sort'],
    tone: 'online' as const,
    note: '5.1× lower planner cost using the indexed key.',
  },
]

const MCP_TOOLS = [
  {
    name: 'list_challenges',
    role: 'Filter 39 problems',
    sample: '{ "difficulty": "medium", "topic": "JOIN" } → 12 challenges',
  },
  {
    name: 'get_schema',
    role: 'Tables & sample rows',
    sample: '{ "table": "employees" } → id, name, department, salary',
  },
  {
    name: 'run_sandbox_query',
    role: 'Execute SQL safely',
    sample: '{ "sql": "SELECT COUNT(*) FROM employees;" } → 3 rows (4 ms)',
  },
  {
    name: 'evaluate_submission',
    role: 'Check your answer',
    sample: '{ "challengeId": 6 } → { "verdict": "match" }',
  },
  {
    name: 'request_guidance',
    role: 'Leak-free hints (1–3)',
    sample: '{ "level": 1 } → "Filter groups with HAVING, not WHERE."',
  },
]

const MCP_CONFIG = `{
  "mcpServers": {
    "sql-compass": {
      "command": "node",
      "args": ["backend/dist/mcp/cli.js"]
    }
  }
}`

function InstrumentCard({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [spot, setSpot] = useState({ x: 0, y: 0, on: false })

  const rawRotateX = useMotionValue(0)
  const rawRotateY = useMotionValue(0)
  const rotateX = useSpring(rawRotateX, TILT_SPRING)
  const rotateY = useSpring(rawRotateY, TILT_SPRING)

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    setSpot({ x, y, on: true })

    if (!reduced) {
      const px = (x / rect.width - 0.5) * 2
      const py = (y / rect.height - 0.5) * 2
      rawRotateX.set(-py * 2.2)
      rawRotateY.set(px * 2.2)
    }
  }

  const handleLeave = () => {
    setSpot((s) => ({ ...s, on: false }))
    rawRotateX.set(0)
    rawRotateY.set(0)
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={
        reduced
          ? undefined
          : {
              rotateX,
              rotateY,
              transformPerspective: 1000,
              transformStyle: 'preserve-3d',
            }
      }
      className={cn(
        'group relative overflow-hidden rounded-2xl border border-border bg-card p-6 sm:p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] transition-[border-color,box-shadow] duration-200 hover:border-border-strong hover:shadow-[0_20px_50px_-24px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]',
        className
      )}
    >
      {/* Specular top-edge hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-brand-border to-transparent opacity-30 transition-opacity duration-300 group-hover:opacity-100"
      />
      {/* Hover highlight sweep (GPU-composited transform/opacity) */}
      {!reduced && (
        <motion.div
          aria-hidden="true"
          initial={{ x: '-120%', opacity: 0 }}
          animate={
            spot.on
              ? { x: '320%', opacity: [0, 0.7, 0] }
              : { x: '-120%', opacity: 0 }
          }
          transition={
            spot.on
              ? { duration: 0.72, ease: EASE_OUT }
              : { duration: 0 }
          }
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12"
          style={{
            background:
              'linear-gradient(90deg, transparent, var(--brand-light), transparent)',
          }}
        />
      )}
      {/* Pointer-tracking ambient light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: spot.on ? 1 : 0,
          background: `radial-gradient(380px circle at ${spot.x}px ${spot.y}px, var(--brand-light), transparent 70%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  )
}

export default function LandingBento() {
  const [judgeIdx, setJudgeIdx] = useState(1)
  const [stepIdx, setStepIdx] = useState(0)
  const [pauseTrace, setPauseTrace] = useState(false)
  const [hintIdx, setHintIdx] = useState(0)
  const [planIdx, setPlanIdx] = useState(1)
  const [mcpIdx, setMcpIdx] = useState(0)
  const [copiedMcp, setCopiedMcp] = useState(false)

  const sectionRef = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })

  const leftColY = useTransform(scrollYProgress, [0, 1], [14, -14])
  const rightColY = useTransform(scrollYProgress, [0, 1], [-12, 18])

  useEffect(() => {
    if (reduced || pauseTrace) return undefined
    const id = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % AGENT_STEPS.length)
    }, 2200)
    return () => window.clearInterval(id)
  }, [reduced, pauseTrace])

  const currentJudge = JUDGE_STATES[judgeIdx]
  const currentPlan = PLAN_MODES[planIdx]
  const currentMcp = MCP_TOOLS[mcpIdx]

  const handleCopyMcp = () => {
    navigator.clipboard?.writeText(MCP_CONFIG).catch(() => {})
    setCopiedMcp(true)
    window.setTimeout(() => setCopiedMcp(false), 1600)
  }

  return (
    <section
      id="story-bento"
      ref={sectionRef}
      className="border-b border-border bg-canvas px-5 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1160px]">
        <div className="mb-12 max-w-[60ch]">
          <h2 className="font-serif text-[clamp(2rem,3.6vw,3rem)] leading-[1.08] font-normal tracking-[-0.02em] text-text-primary">
            Inside every query run
          </h2>
          <p className="mt-3 text-[16px] leading-[1.6] text-text-secondary">
            Interact with each card to see how SQL Compass grades your output, reads the query plan, generates safe hints, and connects to your editor.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left column */}
          <motion.div
            style={{ y: reduced ? 0 : leftColY }}
            className="flex flex-col gap-6 lg:col-span-7"
          >
            {/* Card 1: Verdict judge */}
            <InstrumentCard>
              <div className="flex h-full flex-col justify-between gap-5">
                <div>
                  <h3 className="text-[18px] font-semibold tracking-[-0.015em] text-text-primary">
                    Row-by-row verdict judge
                  </h3>
                  <p className="mt-1.5 text-[14px] leading-[1.55] text-text-secondary">
                    Spots wrong counts, swapped row order, or extra columns without ever revealing the answer query.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1 border-b border-border pb-2.5">
                  {JUDGE_STATES.map((st, i) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setJudgeIdx(i)}
                      className={cn(
                        'relative cursor-pointer rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-[color,transform] active:scale-[0.96]',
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
                    initial={reduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? undefined : { opacity: 0, y: -5 }}
                    transition={{ duration: 0.18, ease: EASE_OUT }}
                    className="space-y-3"
                  >
                    <div className="flex flex-wrap items-center gap-2.5 text-[13px]">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[11.5px] font-semibold',
                          currentJudge.ok
                            ? 'border-online/35 bg-online-bg text-online'
                            : 'border-danger/35 bg-danger-bg text-danger'
                        )}
                      >
                        {currentJudge.ok ? (
                          <CheckCircle2 size={12} />
                        ) : (
                          <AlertCircle size={12} />
                        )}
                        {currentJudge.code}
                      </span>
                      <span className="text-text-secondary">{currentJudge.summary}</span>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-border bg-input font-mono text-[12.5px]">
                      <div className="grid grid-cols-[1.2fr_1fr_92px] border-b border-border bg-subtle/80 px-4 py-2 text-text-muted">
                        <span>department</span>
                        <span className="text-right">avg_salary</span>
                        <span className="text-right">status</span>
                      </div>
                      {currentJudge.rows.map((r, rowIdx) => (
                        <motion.div
                          key={r.col1}
                          initial={reduced ? false : { opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            duration: 0.18,
                            delay: reduced ? 0 : rowIdx * 0.04,
                            ease: EASE_OUT,
                          }}
                          className={cn(
                            'grid grid-cols-[1.2fr_1fr_92px] items-center border-b border-border-subtle px-4 py-2.5 last:border-b-0 tabular-nums',
                            r.diff ? 'bg-danger-bg text-danger' : 'text-text-primary'
                          )}
                        >
                          <span className="truncate">{r.col1}</span>
                          <span className="text-right">{r.col2}</span>
                          <span
                            className={cn(
                              'text-right text-[11.5px] font-medium',
                              r.diff ? 'text-danger' : 'text-online'
                            )}
                          >
                            {r.note}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </InstrumentCard>

            {/* Card 2: Hint agent trace */}
            <InstrumentCard>
              <div
                className="flex h-full flex-col justify-between gap-5"
                onMouseEnter={() => setPauseTrace(true)}
                onMouseLeave={() => setPauseTrace(false)}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[18px] font-semibold tracking-[-0.015em] text-text-primary">
                      Leak-guarded hint pipeline
                    </h3>
                    <p className="mt-1.5 text-[14px] leading-[1.55] text-text-secondary">
                      Every hint passes five automated steps so you get unstuck without losing the learning moment.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-subtle/70 px-2.5 py-1 font-mono text-[11.5px] text-text-secondary">
                    <ShieldCheck size={12} className="text-online" />
                    Auto-stepping
                  </span>
                </div>

                {/* Vertical pipeline with animated copper progress pulse rail */}
                <div className="relative overflow-hidden rounded-xl border border-border bg-input">
                  {/* Continuous left-edge copper progress track */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[3px] bg-border-subtle"
                  >
                    <motion.div
                      initial={false}
                      animate={{ scaleY: (stepIdx + 1) / AGENT_STEPS.length }}
                      transition={reduced ? { duration: 0 } : SPRING}
                      className="h-full w-full origin-top bg-brand/35"
                    />
                    {!reduced && !pauseTrace && (
                      <motion.div
                        key="rail-pulse"
                        initial={{ y: '-25%', opacity: 0 }}
                        animate={{ y: '420%', opacity: [0, 0.9, 0] }}
                        transition={{
                          duration: 2.2,
                          repeat: Infinity,
                          ease: 'linear',
                        }}
                        className="absolute inset-x-0 top-0 h-1/4 rounded-full bg-gradient-to-b from-transparent via-brand to-transparent"
                      />
                    )}
                  </div>
                  <div className="divide-y divide-border-subtle">
                    {AGENT_STEPS.map((s, i) => {
                      const active = i === stepIdx
                      const passed = i < stepIdx
                      return (
                        <button
                          key={s.node}
                          type="button"
                          onClick={() => {
                            setPauseTrace(true)
                            setStepIdx(i)
                          }}
                          className={cn(
                            'relative flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors',
                            active
                              ? 'bg-brand-muted/70'
                              : 'hover:bg-subtle/50'
                          )}
                        >
                          {active && (
                            <motion.span
                              layoutId="agent-active-rail"
                              transition={reduced ? { duration: 0 } : SPRING}
                              className="absolute inset-y-0 left-0 z-20 w-[3px] bg-brand"
                              aria-hidden="true"
                            />
                          )}
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="relative inline-flex h-5 w-5 shrink-0 items-center justify-center">
                              {active && !reduced && !pauseTrace && (
                                <motion.span
                                  aria-hidden="true"
                                  initial={{ scale: 1, opacity: 0.55 }}
                                  animate={{ scale: 1.75, opacity: 0 }}
                                  transition={{
                                    duration: 1.6,
                                    repeat: Infinity,
                                    ease: EASE_OUT,
                                  }}
                                  className="absolute inset-0 rounded-full border border-brand"
                                />
                              )}
                              <motion.span
                                initial={false}
                                animate={reduced ? undefined : { scale: active ? 1.08 : 1 }}
                                transition={SPRING}
                                className={cn(
                                  'relative inline-flex h-5 w-5 items-center justify-center rounded-full border font-mono text-[11px] font-semibold transition-colors',
                                  active
                                    ? 'border-brand bg-brand text-cta-fg'
                                    : passed
                                      ? 'border-online/45 bg-online-bg text-online'
                                      : 'border-border-strong bg-card text-text-muted'
                                )}
                              >
                                {i + 1}
                              </motion.span>
                            </span>
                            <div className="min-w-0">
                              <span
                                className={cn(
                                  'block text-[13px] font-semibold',
                                  active ? 'text-text-primary' : 'text-text-secondary'
                                )}
                              >
                                {s.node}
                              </span>
                              <span className="block truncate text-[12px] text-text-muted">
                                {s.detail}
                              </span>
                            </div>
                          </div>
                          <span
                            className={cn(
                              'shrink-0 font-mono text-[11.5px]',
                              active ? 'text-brand' : 'text-text-muted'
                            )}
                          >
                            {s.status}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Live ThoughtLine reasoning trace for Get Hint */}
                <div className="rounded-xl border border-border bg-input px-4 py-3">
                  <ThoughtLine
                    working={!pauseTrace && stepIdx < AGENT_STEPS.length - 1}
                    label="Drafting safe hint…"
                    doneLabel="Leak-checked in"
                    glyph="dot"
                    glyphColor="var(--brand-primary)"
                    color="var(--text-primary)"
                    fontSize={13}
                    steps={AGENT_STEPS.slice(0, stepIdx + 1).map(
                      (step) => `${step.node} — ${step.status}`
                    )}
                    collapsible={true}
                    collapseOnSettle={false}
                    showTimer={true}
                    elapsed={(stepIdx + 1) * 0.2}
                  />
                </div>

                {/* Interactive hint level drawer */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-subtle/60 px-4 py-3.5">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <Needle
                      state={hintIdx === 2 ? 'correct' : 'idle'}
                      size={20}
                      className="shrink-0"
                    />
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={hintIdx}
                        initial={reduced ? false : { opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduced ? undefined : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.16, ease: EASE_OUT }}
                        className="text-[13px] leading-[1.5] text-text-primary"
                      >
                        {HINT_LEVELS[hintIdx].text}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    {HINT_LEVELS.map((h, i) => (
                      <button
                        key={h.level}
                        type="button"
                        onClick={() => setHintIdx(i)}
                        aria-label={`Hint level ${h.level}: ${h.label}`}
                        className={cn(
                          'relative cursor-pointer rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-[color,transform] active:scale-[0.94]',
                          hintIdx === i
                            ? 'text-brand'
                            : 'text-text-secondary hover:bg-card hover:text-text-primary'
                        )}
                      >
                        {hintIdx === i && (
                          <motion.span
                            layoutId="hint-level-pill"
                            transition={SPRING}
                            className="absolute inset-0 rounded-md border border-brand-border bg-brand-muted"
                          />
                        )}
                        <span className="relative z-10 font-mono">L{h.level}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </InstrumentCard>
          </motion.div>

          {/* Right column */}
          <motion.div
            style={{ y: reduced ? 0 : rightColY }}
            className="flex flex-col gap-6 lg:col-span-5"
          >
            {/* Card 3: EXPLAIN plan */}
            <InstrumentCard>
              <div className="flex h-full flex-col justify-between gap-5">
                <div>
                  <h3 className="text-[18px] font-semibold tracking-[-0.015em] text-text-primary">
                    EXPLAIN plan cost
                  </h3>
                  <p className="mt-1.5 text-[14px] leading-[1.55] text-text-secondary">
                    See how PostgreSQL executes your query and compare a full scan against an index lookup.
                  </p>
                </div>

                <div className="flex gap-1 border-b border-border pb-2.5">
                  {PLAN_MODES.map((mode, i) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setPlanIdx(i)}
                      className={cn(
                        'relative cursor-pointer rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-[color,transform] active:scale-[0.96]',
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
                  <div className="rounded-xl border border-border bg-input p-4">
                    <div className="mb-2 flex items-baseline justify-between">
                      <span className="text-[12.5px] text-text-secondary">Estimated cost</span>
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={currentPlan.id}
                          initial={reduced ? false : { opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={reduced ? undefined : { opacity: 0, y: 4 }}
                          transition={{ duration: 0.16, ease: EASE_OUT }}
                          className={cn(
                            'font-mono text-[20px] font-semibold tabular-nums',
                            currentPlan.tone === 'online' ? 'text-online' : 'text-warning'
                          )}
                        >
                          {currentPlan.totalCost}
                        </motion.span>
                      </AnimatePresence>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-subtle">
                      <motion.div
                        animate={{ scaleX: currentPlan.ratio }}
                        transition={{ duration: 0.34, ease: EASE_OUT }}
                        className={cn(
                          'h-full w-full origin-left rounded-full',
                          currentPlan.tone === 'online' ? 'bg-online' : 'bg-warning'
                        )}
                      />
                    </div>
                    <p className="mt-2.5 text-[12.5px] text-text-muted">{currentPlan.note}</p>
                  </div>

                  <div className="grid grid-cols-3 divide-x divide-border rounded-xl border border-border bg-input font-mono text-[12.5px]">
                    <div className="p-3">
                      <div className="text-[11px] text-text-muted">startup</div>
                      <div className="mt-1 font-semibold text-text-primary tabular-nums">
                        {currentPlan.startupCost}
                      </div>
                    </div>
                    <div className="p-3">
                      <div className="text-[11px] text-text-muted">rows</div>
                      <div className="mt-1 font-semibold text-text-primary tabular-nums">
                        {currentPlan.planRows}
                      </div>
                    </div>
                    <div className="p-3">
                      <div className="text-[11px] text-text-muted">width</div>
                      <div className="mt-1 font-semibold text-text-primary tabular-nums">
                        {currentPlan.planWidth}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 font-mono text-[12px]">
                    {currentPlan.nodeTypes.map((node, i) => (
                      <span key={node} className="inline-flex items-center gap-2">
                        <span className="rounded-md border border-border bg-subtle/70 px-2.5 py-1 text-text-primary">
                          {node}
                        </span>
                        {i < currentPlan.nodeTypes.length - 1 && (
                          <ArrowRight size={12} className="text-text-muted" />
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </InstrumentCard>

            {/* Card 4: MCP server */}
            <InstrumentCard>
              <div id="mcp" className="flex h-full flex-col justify-between gap-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="flex items-center gap-2 text-[18px] font-semibold tracking-[-0.015em] text-text-primary">
                      <Terminal size={16} className="shrink-0 text-brand" />
                      <span>Use inside your editor</span>
                    </h3>
                    <p className="mt-1.5 text-[14px] leading-[1.55] text-text-secondary">
                      Connect Claude Code or Cursor over MCP. Click any tool below to preview a real call.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyMcp}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-elevated px-3 py-1.5 font-mono text-[12px] text-text-secondary transition-[border-color,color,background-color,transform] hover:border-brand-border hover:text-text-primary active:scale-[0.95]"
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
                  {MCP_TOOLS.map((tool, i) => {
                    const active = mcpIdx === i
                    return (
                      <button
                        key={tool.name}
                        type="button"
                        onClick={() => setMcpIdx(i)}
                        className={cn(
                          'flex w-full cursor-pointer items-baseline justify-between gap-3 px-3.5 py-2.5 text-left font-mono text-[12px] transition-colors',
                          active ? 'bg-brand-muted/70' : 'hover:bg-subtle/60'
                        )}
                      >
                        <span className={cn('shrink-0 font-medium', active ? 'text-brand' : 'text-text-primary')}>
                          {tool.name}
                        </span>
                        <span className="truncate text-right text-text-muted">{tool.role}</span>
                      </button>
                    )
                  })}
                </div>

                <div className="overflow-hidden rounded-xl border border-border bg-input">
                  <div className="border-b border-border bg-subtle/60 px-3.5 py-1.5 font-mono text-[11px] text-text-muted">
                    sample call
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentMcp.name}
                      initial={reduced ? false : { opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduced ? undefined : { opacity: 0, y: -3 }}
                      transition={{ duration: 0.14, ease: EASE_OUT }}
                      className="px-3.5 py-2.5 font-mono text-[11.5px] leading-relaxed text-text-primary"
                    >
                      {currentMcp.sample}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </InstrumentCard>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
