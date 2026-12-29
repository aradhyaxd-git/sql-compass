import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
} from 'framer-motion'
import {
  ArrowRight,
  Sun,
  Moon,
  Command,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Terminal,
  Plus,
  Minus,
} from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { useAuth } from '@/context/AuthContext'
import Antigravity from '@/components/ui/Antigravity'
import Needle from '@/components/mascot/Needle'
import QueryXRay from '@/components/xray/QueryXRay'
import CommandPalette from '@/components/ui/CommandPalette'
import { cn } from '@/lib/cn'

const SPRING = { type: 'spring' as const, stiffness: 420, damping: 32, mass: 0.7 }
const EASE_OUT = [0.23, 1, 0.32, 1] as const

const STACK_ITEMS = [
  'PostgreSQL 16',
  'Claude Code (MCP)',
  'Cursor',
  'CodeMirror 6',
  'LangGraph',
]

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
  { name: 'list_challenges', role: 'Filter 39 problems by difficulty or topic' },
  { name: 'get_schema', role: 'Read tables, column types, and sample rows' },
  { name: 'run_sandbox_query', role: 'Execute SQL in isolated PostgreSQL' },
  { name: 'evaluate_submission', role: 'Judge query against hidden reference' },
  { name: 'request_guidance', role: 'Get leak-guarded hints (levels 1-3)' },
]

const MCP_CONFIG = `{
  "mcpServers": {
    "sql-compass": {
      "command": "node",
      "args": ["backend/dist/mcp/cli.js"]
    }
  }
}`

const PROBLEMS = [
  { id: '001', title: 'List All Employees', topic: 'SELECT', difficulty: 'easy' as const },
  { id: '002', title: 'Find High Earners', topic: 'WHERE', difficulty: 'easy' as const },
  { id: '003', title: 'Department Headcount', topic: 'GROUP BY', difficulty: 'easy' as const },
  { id: '004', title: 'Most Recent Hires', topic: 'LIMIT', difficulty: 'easy' as const },
  { id: '005', title: 'Employees Without Managers', topic: 'IS NULL', difficulty: 'easy' as const },
  { id: '006', title: 'Average Salary by Department', topic: 'HAVING', difficulty: 'medium' as const },
  { id: '007', title: 'Salary Band Classification', topic: 'CASE WHEN', difficulty: 'medium' as const },
  { id: '008', title: 'Top Customers by Revenue', topic: 'JOIN', difficulty: 'medium' as const },
  { id: '009', title: 'Customers With No Orders', topic: 'LEFT JOIN', difficulty: 'medium' as const },
  { id: '010', title: 'Average Order Value per City', topic: 'HAVING', difficulty: 'medium' as const },
  { id: '011', title: 'Second Highest Salary', topic: 'Subquery', difficulty: 'hard' as const },
  { id: '012', title: 'Monthly Revenue Trend', topic: 'EXTRACT', difficulty: 'hard' as const },
]

const FAQS = [
  {
    q: 'Does it run real PostgreSQL?',
    a: 'Yes. Queries execute in an isolated PostgreSQL 16 sandbox with a 5-second timeout, 500-row cap, and a 2 MB response budget.',
  },
  {
    q: 'Do hints give away the answer?',
    a: 'No. The LangGraph tutor classifies your error first, steps through levels 1 to 3, and passes every draft through a leak guard before showing it.',
  },
  {
    q: 'Can I connect SQL Compass to Claude Code or Cursor?',
    a: 'Yes. The built-in MCP server exposes 5 tools so your editor can list challenges, inspect schemas, run queries, evaluate solutions, and request hints.',
  },
  {
    q: 'Are write queries safe to practice?',
    a: 'Write exercises run inside ephemeral transactions that roll back cleanly, keeping the shared sandbox dataset intact.',
  },
  {
    q: 'Do I need to install PostgreSQL locally?',
    a: 'No local database setup is required. Open a challenge in your browser and start writing SQL immediately.',
  },
]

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
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.34, ease: EASE_OUT }}
      onMouseMove={(e) => {
        const rect = ref.current?.getBoundingClientRect()
        if (!rect) return
        setSpot({ x: e.clientX - rect.left, y: e.clientY - rect.top, on: true })
      }}
      onMouseLeave={() => setSpot((s) => ({ ...s, on: false }))}
      className={cn(
        'relative overflow-hidden rounded-xl border border-border-strong bg-card p-6 shadow-[var(--xi-highlight)] transition-colors hover:border-brand/50',
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: spot.on ? 1 : 0,
          background: `radial-gradient(280px circle at ${spot.x}px ${spot.y}px, var(--brand-light), transparent 72%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  )
}

export default function Landing() {
  const { theme, toggleTheme } = useTheme()
  const { isSignedIn } = useAuth()
  const isDark = theme === 'dark'

  const [paletteOpen, setPaletteOpen] = useState(false)
  const [judgeIdx, setJudgeIdx] = useState(1)
  const [stepIdx, setStepIdx] = useState(4)
  const [hintIdx, setHintIdx] = useState(0)
  const [planIdx, setPlanIdx] = useState(1)
  const [copiedMcp, setCopiedMcp] = useState(false)
  const [filter, setFilter] = useState<'all' | 'easy' | 'medium' | 'hard'>('all')
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [logoHover, setLogoHover] = useState(false)

  const currentJudge = JUDGE_STATES[judgeIdx]
  const currentPlan = PLAN_MODES[planIdx]

  const { scrollYProgress } = useScroll()
  const navProgress = useSpring(scrollYProgress, { stiffness: 280, damping: 32, restDelta: 0.001 })

  const filteredProblems = PROBLEMS.filter((p) => filter === 'all' || p.difficulty === filter)

  const handleCopyMcp = () => {
    navigator.clipboard?.writeText(MCP_CONFIG).catch(() => {})
    setCopiedMcp(true)
    window.setTimeout(() => setCopiedMcp(false), 1600)
  }

  return (
    <div className="min-h-[100dvh] bg-canvas text-text-primary transition-colors duration-200">
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />

      {/* Minimal sticky navbar */}
      <header className="sticky top-0 z-40 border-b border-border bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1160px] items-center justify-between gap-3 px-5">
          <Link
            to="/"
            onMouseEnter={() => setLogoHover(true)}
            onMouseLeave={() => setLogoHover(false)}
            className="inline-flex shrink-0 items-center gap-2 text-[15px] font-semibold text-text-primary"
          >
            <Needle state={logoHover ? 'correct' : 'idle'} size={22} />
            <span>SQL Compass</span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-[13px] font-medium text-text-secondary md:flex"
          >
            <Link to="/dashboard" className="transition-colors hover:text-text-primary">
              Challenges
            </Link>
            <Link to="/xray" className="transition-colors hover:text-text-primary">
              Query X-ray
            </Link>
            <a href="#mcp" className="transition-colors hover:text-text-primary">
              MCP
            </a>
            <a href="#faq" className="transition-colors hover:text-text-primary">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
              className="hidden h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border-strong bg-card px-2.5 font-mono text-xs text-text-secondary transition-colors hover:text-text-primary sm:inline-flex"
            >
              <Command size={12} />
              <span>K</span>
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={toggleTheme}
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-border-strong bg-card text-text-secondary transition-colors hover:text-text-primary"
            >
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </motion.button>
            <motion.div whileTap={{ scale: 0.96 }}>
              <Link
                to={isSignedIn ? '/dashboard' : '/auth/register'}
                className="inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-md bg-brand px-3.5 text-[13px] font-semibold text-brand-on transition-colors hover:bg-brand-hover"
              >
                Start practising
              </Link>
            </motion.div>
          </div>
        </div>
        <motion.div
          style={{ scaleX: navProgress, transformOrigin: '0% 50%' }}
          className="h-[2px] w-full bg-brand"
          aria-hidden="true"
        />
      </header>

      <main>
        {/* 1. HERO — Antigravity ring framed strictly behind headline, fading cleanly above the product */}
        <section className="relative overflow-hidden px-5 pt-14 pb-16 sm:pt-20 sm:pb-20">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[440px]"
            aria-hidden="true"
            style={{
              maskImage: 'linear-gradient(to bottom, black 45%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, black 45%, transparent 100%)',
            }}
          >
            <Antigravity
              lightMode={!isDark}
              colors={
                isDark
                  ? ['#E07A5F', '#FFFFFF', '#737373']
                  : ['#C2613F', '#141413', '#8C8881']
              }
              colorMode="flow"
              count={720}
              magnetRadius={15}
              ringRadius={14}
              particleSize={0.9}
              ambient={0.08}
              opacity={isDark ? 0.42 : 0.28}
              autoAnimate={true}
              interactive={true}
              clickRipple={true}
              intro={true}
            />
          </div>

          <div className="relative z-10 mx-auto max-w-[1160px] text-center">
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.36, ease: EASE_OUT }}
              className="mx-auto max-w-[18ch] font-display text-[clamp(2.5rem,5.2vw,4.1rem)] leading-[1.08] font-semibold tracking-[-0.025em] text-text-primary"
            >
              See every clause run.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, delay: 0.06, ease: EASE_OUT }}
              className="mx-auto mt-4 max-w-[50ch] text-[16px] text-text-secondary"
            >
              Practice PostgreSQL 16 in your browser with live EXPLAIN plans and hints that never spoil the answer.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: 0.1, ease: EASE_OUT }}
              className="mt-7 flex flex-wrap items-center justify-center gap-3"
            >
              <motion.div whileTap={{ scale: 0.96 }}>
                <Link
                  to={isSignedIn ? '/dashboard' : '/auth/register'}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand px-6 text-sm font-semibold text-brand-on transition-colors hover:bg-brand-hover"
                >
                  <span>Start practising</span>
                  <ArrowRight size={15} />
                </Link>
              </motion.div>
              <motion.div whileTap={{ scale: 0.96 }}>
                <Link
                  to="/xray"
                  className="inline-flex h-11 items-center rounded-lg border border-border-strong bg-card px-5 text-sm font-medium text-text-primary transition-colors hover:bg-subtle"
                >
                  Open Query X-ray
                </Link>
              </motion.div>
            </motion.div>

            {/* Product centerpiece — zero background clutter */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.16, ease: EASE_OUT }}
              className="mt-12 rounded-xl border border-border-strong bg-card p-1.5 text-left shadow-[var(--xi-shadow-panel)]"
            >
              <QueryXRay />
            </motion.div>
          </div>
        </section>

        {/* 2. REAL STACK / COMPATIBILITY STRIP (no fake customer logos) */}
        <section aria-label="Built with" className="border-y border-border bg-card/40">
          <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-center gap-x-10 gap-y-4 px-5 py-6 sm:justify-between">
            <span className="text-xs font-medium text-text-muted">Built for &amp; compatible with</span>
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 font-mono text-sm font-medium text-text-secondary">
              {STACK_ITEMS.map((item) => (
                <span key={item} className="transition-colors hover:text-text-primary">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 3. BENTO GRID — real backend product capabilities */}
        <section className="mx-auto max-w-[1160px] px-5 py-20">
          <div className="mb-8">
            <h2 className="font-display text-[clamp(1.6rem,2.8vw,2.2rem)] font-semibold tracking-[-0.02em] text-text-primary">
              Inside every run
            </h2>
            <p className="mt-1.5 text-[15px] text-text-secondary">
              Click any state below to inspect what the judge, planner, hint graph, and MCP server actually do.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* A: Judge diff */}
            <SpotlightCard className="lg:col-span-7">
              <div className="flex h-full flex-col justify-between gap-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-text-primary">
                    Deterministic verdict judge
                  </h3>
                  <span className="font-mono text-xs text-text-muted">judgeService.ts</span>
                </div>

                <div className="flex flex-wrap gap-1 border-b border-border pb-2">
                  {JUDGE_STATES.map((st, i) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setJudgeIdx(i)}
                      className={cn(
                        'relative cursor-pointer px-2.5 py-1 font-mono text-xs font-medium transition-colors',
                        judgeIdx === i
                          ? st.ok
                            ? 'text-online'
                            : 'text-danger'
                          : 'text-text-secondary hover:text-text-primary'
                      )}
                    >
                      {st.label}
                      {judgeIdx === i && (
                        <motion.span
                          layoutId="judge-underline"
                          transition={SPRING}
                          className={cn(
                            'absolute inset-x-0 -bottom-2 h-[2px]',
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
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16, ease: EASE_OUT }}
                    className="space-y-3"
                  >
                    <div className="flex items-center gap-2 font-mono text-xs">
                      {currentJudge.ok ? (
                        <CheckCircle2 size={15} className="text-online" />
                      ) : (
                        <AlertCircle size={15} className="text-danger" />
                      )}
                      <span className={currentJudge.ok ? 'text-online' : 'text-danger'}>
                        {currentJudge.code}
                      </span>
                      <span className="text-text-secondary">{currentJudge.message}</span>
                    </div>

                    <div className="overflow-hidden rounded-lg border border-border bg-input font-mono text-xs">
                      <div className="grid grid-cols-2 border-b border-border bg-subtle px-3 py-1.5 text-text-muted">
                        <span>department</span>
                        <span className="text-right">avg_salary</span>
                      </div>
                      {currentJudge.rows.map((r) => (
                        <div
                          key={r.col1}
                          className={cn(
                            'grid grid-cols-2 border-b border-border-subtle px-3 py-1.5 last:border-b-0 tabular-nums',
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

            {/* B: EXPLAIN plan cost */}
            <SpotlightCard className="lg:col-span-5">
              <div className="flex h-full flex-col justify-between gap-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-text-primary">
                    EXPLAIN plan metrics
                  </h3>
                  <span className="font-mono text-xs text-text-muted">executionService.ts</span>
                </div>

                <div className="flex gap-1 border-b border-border pb-2">
                  {PLAN_MODES.map((mode, i) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setPlanIdx(i)}
                      className={cn(
                        'relative cursor-pointer px-2.5 py-1 font-mono text-xs font-medium transition-colors',
                        planIdx === i ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary'
                      )}
                    >
                      {mode.label}
                      {planIdx === i && (
                        <motion.span
                          layoutId="plan-underline"
                          transition={SPRING}
                          className="absolute inset-x-0 -bottom-2 h-[2px] bg-brand"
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
                    <div className="h-2 overflow-hidden rounded-sm bg-subtle">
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

                  <div className="grid grid-cols-3 divide-x divide-border rounded-lg border border-border bg-input font-mono text-xs">
                    <div className="p-2.5">
                      <div className="text-text-muted">startup</div>
                      <div className="mt-0.5 font-semibold text-text-primary tabular-nums">
                        {currentPlan.startupCost}
                      </div>
                    </div>
                    <div className="p-2.5">
                      <div className="text-text-muted">rows</div>
                      <div className="mt-0.5 font-semibold text-text-primary tabular-nums">
                        {currentPlan.planRows}
                      </div>
                    </div>
                    <div className="p-2.5">
                      <div className="text-text-muted">width</div>
                      <div className="mt-0.5 font-semibold text-text-primary tabular-nums">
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

            {/* C: Hint agent process trace */}
            <SpotlightCard className="lg:col-span-7">
              <div className="flex h-full flex-col justify-between gap-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-text-primary">
                    Hint agent trace
                  </h3>
                  <span className="font-mono text-xs text-text-muted">hintGraph.ts</span>
                </div>

                <div className="divide-y divide-border-subtle overflow-hidden rounded-lg border border-border bg-input">
                  {AGENT_STEPS.map((s, i) => {
                    const active = i === stepIdx
                    return (
                      <button
                        key={s.node}
                        type="button"
                        onClick={() => setStepIdx(i)}
                        className={cn(
                          'flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2 text-left font-mono text-xs transition-colors',
                          active ? 'bg-brand-muted text-text-primary' : 'text-text-secondary hover:bg-subtle/60'
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className={cn('w-4 tabular-nums', active ? 'text-brand' : 'text-text-muted')}>
                            {i + 1}
                          </span>
                          <span className={cn('font-semibold', active && 'text-brand')}>{s.node}</span>
                          <span className="hidden truncate text-text-muted sm:inline">{s.action}</span>
                        </div>
                        <span className="shrink-0 text-text-muted">{s.out}</span>
                      </button>
                    )
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-subtle/60 px-3.5 py-2.5">
                  <div className="flex items-center gap-2">
                    <Needle state={hintIdx === 2 ? 'correct' : 'idle'} size={18} />
                    <span className="font-mono text-xs text-text-primary">
                      {HINT_LEVELS[hintIdx].text}
                    </span>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    {HINT_LEVELS.map((h, i) => (
                      <button
                        key={h.level}
                        type="button"
                        onClick={() => setHintIdx(i)}
                        className={cn(
                          'h-6 w-7 cursor-pointer rounded border font-mono text-xs font-semibold transition-colors',
                          hintIdx === i
                            ? 'border-brand-border bg-brand-muted text-brand'
                            : 'border-border bg-card text-text-secondary hover:text-text-primary'
                        )}
                      >
                        {h.level}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </SpotlightCard>

            {/* D: MCP server */}
            <SpotlightCard className="lg:col-span-5">
              <div id="mcp" className="flex h-full flex-col justify-between gap-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 font-display text-base font-semibold text-text-primary">
                    <Terminal size={15} className="text-brand" />
                    <span>MCP server</span>
                  </h3>
                  <button
                    type="button"
                    onClick={handleCopyMcp}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border-strong bg-elevated px-2.5 py-1 font-mono text-xs text-text-secondary transition-colors hover:text-text-primary"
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

                <div className="divide-y divide-border-subtle rounded-lg border border-border bg-input">
                  {MCP_TOOLS.map((tool) => (
                    <div
                      key={tool.name}
                      className="flex items-baseline justify-between gap-3 px-3 py-1.5 font-mono text-xs"
                    >
                      <span className="shrink-0 text-brand">{tool.name}</span>
                      <span className="truncate text-right text-text-muted">{tool.role}</span>
                    </div>
                  ))}
                </div>

                <pre className="overflow-x-auto rounded-lg border border-border bg-input p-3 font-mono text-xs leading-relaxed text-text-primary">
                  {MCP_CONFIG}
                </pre>
              </div>
            </SpotlightCard>
          </div>
        </section>

        {/* 4. PROBLEM BANK */}
        <section id="problems" className="mx-auto max-w-[1160px] border-t border-border px-5 py-20">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-[clamp(1.6rem,2.8vw,2.2rem)] font-semibold tracking-[-0.02em] text-text-primary">
                39 seeded challenges
              </h2>
              <p className="mt-1 text-[15px] text-text-secondary">
                Select a difficulty to filter the bank.
              </p>
            </div>

            <div className="relative flex gap-1 border-b border-border pb-1">
              {(['all', 'easy', 'medium', 'hard'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setFilter(lvl)}
                  className={cn(
                    'relative cursor-pointer px-3 py-1.5 text-xs font-medium capitalize transition-colors',
                    filter === lvl ? 'text-brand' : 'text-text-secondary hover:text-text-primary'
                  )}
                >
                  {lvl}
                  {filter === lvl && (
                    <motion.span
                      layoutId="problem-tab-underline"
                      transition={SPRING}
                      className="absolute inset-x-0 -bottom-1 h-[2px] bg-brand"
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-border-strong bg-card">
            <div className="divide-y divide-border">
              <AnimatePresence mode="popLayout">
                {filteredProblems.map((p) => (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.14, ease: EASE_OUT }}
                  >
                    <Link
                      to="/dashboard"
                      className="group flex items-center justify-between gap-4 px-5 py-3 transition-colors hover:bg-subtle/70"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <span className="font-mono text-xs text-text-muted tabular-nums">
                          {p.id}
                        </span>
                        <span className="truncate text-[14.5px] font-medium text-text-primary transition-colors group-hover:text-brand">
                          {p.title}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-4">
                        <span className="hidden font-mono text-xs text-text-muted sm:inline">
                          {p.topic}
                        </span>
                        <span
                          className={cn(
                            'w-14 text-right font-mono text-xs capitalize',
                            p.difficulty === 'easy'
                              ? 'text-online'
                              : p.difficulty === 'medium'
                                ? 'text-warning'
                                : 'text-danger'
                          )}
                        >
                          {p.difficulty}
                        </span>
                        <ArrowRight
                          size={14}
                          className="-translate-x-1 text-brand opacity-0 transition-[opacity,transform] duration-150 group-hover:translate-x-0 group-hover:opacity-100"
                        />
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            <div className="flex items-center justify-between border-t border-border bg-subtle/60 px-5 py-3 text-xs text-text-secondary">
              <span className="font-mono tabular-nums">
                {filteredProblems.length} shown of 39 total
              </span>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1 font-medium text-brand hover:underline"
              >
                <span>Open all 39</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </section>

        {/* 5. FAQ */}
        <section id="faq" className="mx-auto max-w-[1160px] border-t border-border px-5 py-20">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="font-display text-[clamp(1.6rem,2.6vw,2.1rem)] font-semibold tracking-[-0.02em] text-text-primary">
                Questions
              </h2>
              <p className="mt-1.5 text-[15px] text-text-secondary">
                How the sandbox, tutor, and MCP tools work.
              </p>
            </div>

            <div className="divide-y divide-border overflow-hidden rounded-xl border border-border-strong bg-card lg:col-span-8">
              {FAQS.map((item, i) => {
                const open = openFaq === i
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : i)}
                      aria-expanded={open}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-subtle/50"
                    >
                      <span className="text-[15px] font-medium text-text-primary">{item.q}</span>
                      <span className="shrink-0 text-text-muted">
                        {open ? <Minus size={16} /> : <Plus size={16} />}
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: EASE_OUT }}
                          className="overflow-hidden"
                        >
                          <p className="px-5 pb-4 text-sm leading-relaxed text-text-secondary">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* 6. CALM CLOSING BAND with Antigravity particle field */}
        <section className="mx-auto max-w-[1160px] px-5 pb-20">
          <div className="relative overflow-hidden rounded-2xl border border-border-strong bg-card px-6 py-20 text-center">
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <Antigravity
                lightMode={!isDark}
                colors={
                  isDark
                    ? ['#E07A5F', '#FFFFFF', '#737373']
                    : ['#C2613F', '#141413', '#8C8881']
                }
                colorMode="flow"
                count={700}
                magnetRadius={15}
                ringRadius={14}
                particleSize={0.9}
                ambient={0.1}
                opacity={isDark ? 0.45 : 0.3}
                autoAnimate={true}
                interactive={true}
                clickRipple={true}
                intro={false}
              />
            </div>
            <div className="relative z-10">
              <h2 className="font-display text-[clamp(1.8rem,3.4vw,2.6rem)] font-semibold tracking-[-0.025em] text-text-primary">
                Ready to write real SQL?
              </h2>
              <p className="mx-auto mt-3 max-w-[44ch] text-[15px] text-text-secondary">
                No local database setup required. Open a challenge and run your first query.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <motion.div whileTap={{ scale: 0.96 }}>
                  <Link
                    to={isSignedIn ? '/dashboard' : '/auth/register'}
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand px-6 text-sm font-semibold text-brand-on transition-colors hover:bg-brand-hover"
                  >
                    <span>Start practising</span>
                    <ArrowRight size={15} />
                  </Link>
                </motion.div>
                <motion.div whileTap={{ scale: 0.96 }}>
                  <Link
                    to="/dashboard"
                    className="inline-flex h-11 items-center rounded-lg border border-border-strong bg-elevated px-5 text-sm font-medium text-text-primary transition-colors hover:bg-subtle"
                  >
                    Browse 39 challenges
                  </Link>
                </motion.div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-canvas">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-5 py-7 text-[13px] text-text-secondary">
          <div className="inline-flex items-center gap-2 font-medium text-text-primary">
            <Needle state="idle" size={18} />
            <span>SQL Compass</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/dashboard" className="transition-colors hover:text-text-primary">
              Challenges
            </Link>
            <Link to="/xray" className="transition-colors hover:text-text-primary">
              Query X-ray
            </Link>
            <Link to="/profile" className="transition-colors hover:text-text-primary">
              Progress
            </Link>
            <Link to="/privacy" className="transition-colors hover:text-text-primary">
              Privacy
            </Link>
            <Link to="/terms" className="transition-colors hover:text-text-primary">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
