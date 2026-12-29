import { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
} from 'framer-motion'
import {
  ArrowRight,
  Sun,
  Moon,
  Command,
  CornerDownLeft,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Terminal,
  ChevronRight,
} from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { useAuth } from '@/context/AuthContext'
import GradientASCII from '@/components/ui/GradientASCII'
import Needle from '@/components/mascot/Needle'
import QueryXRay from '@/components/xray/QueryXRay'
import CommandPalette from '@/components/ui/CommandPalette'
import { cn } from '@/lib/cn'

const SPRING = { type: 'spring' as const, stiffness: 420, damping: 32, mass: 0.7 }
const EASE_OUT = [0.23, 1, 0.32, 1] as const

const HERO_PRESETS = [
  {
    label: 'Avg salary',
    sql: 'SELECT department, ROUND(AVG(salary), 2) FROM employees GROUP BY department HAVING AVG(salary) > 65000;',
  },
  {
    label: 'No orders',
    sql: 'SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;',
  },
  {
    label: '2nd highest',
    sql: 'SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees);',
  },
]

// Real VerdictReason states verified from backend/src/services/judgeService.ts
const JUDGE_STATES = [
  {
    id: 'match',
    label: 'Match',
    ok: true,
    code: 'match',
    message: 'All rows, columns, and types match the reference result.',
    detail: 'Exact precision preserved ("007" !== 7, "Admin" !== "admin").',
  },
  {
    id: 'row_count_mismatch',
    label: 'Row count',
    ok: false,
    code: 'row_count_mismatch',
    message: 'Expected 3 rows, but your query returned 5.',
    detail: 'Check whether your WHERE or HAVING filter is dropping rows too late.',
  },
  {
    id: 'column_count_mismatch',
    label: 'Columns',
    ok: false,
    code: 'column_count_mismatch',
    message: 'Expected 2 columns, but your query returned 3.',
    detail: 'Extra projected columns are flagged before row comparison begins.',
  },
  {
    id: 'order_mismatch',
    label: 'Sort order',
    ok: false,
    code: 'order_mismatch',
    message: 'Values match, but row order differs from the expected output.',
    detail: 'Triggered only on challenges where orderMatters is enabled.',
  },
]

// Real LangGraph nodes verified from backend/src/graphs/hintGraph.ts
const HINT_TRACE = [
  { step: 'judge', label: 'Run against reference' },
  { step: 'classify_error', label: 'Classify mistake' },
  { step: 'pick_level', label: 'Pick level (1-3)' },
  { step: 'generate_hint', label: 'Draft nudge' },
  { step: 'leak_guard', label: 'Block answer leaks' },
]

const HINT_LEVELS = [
  {
    level: '1',
    title: 'Nudge',
    body: 'You are filtering on an aggregate before groups exist. Check which clause runs after GROUP BY.',
  },
  {
    level: '2',
    title: 'Concept',
    body: 'WHERE evaluates individual rows before grouping. HAVING evaluates grouped summaries after grouping.',
  },
  {
    level: '3',
    title: 'Structure',
    body: 'Keep GROUP BY department first, then place HAVING AVG(salary) > 65000 directly beneath it.',
  },
]

// Real EXPLAIN scan comparison derived from executionService.ts metrics
const PLAN_MODES = [
  {
    id: 'seq',
    label: 'Seq Scan',
    cost: 42.5,
    maxCost: 50,
    note: 'Scans every table page sequentially. Fine on small tables, slow at scale.',
    tone: 'warning' as const,
  },
  {
    id: 'index',
    label: 'Index Scan',
    cost: 8.4,
    maxCost: 50,
    note: 'Uses an index on the filter column to read only matching pages.',
    tone: 'online' as const,
  },
]

// Real 5 MCP tools verified from backend/src/mcp/tools.ts
const MCP_TOOLS = [
  'list_challenges',
  'get_schema',
  'run_sandbox_query',
  'evaluate_submission',
  'request_guidance',
]

const MCP_CONFIG = `{
  "mcpServers": {
    "sql-compass": {
      "command": "node",
      "args": ["backend/dist/mcp/cli.js"]
    }
  }
}`

// Real challenge titles from backend/src/seed.ts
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
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.36, ease: EASE_OUT }}
      onMouseMove={(e) => {
        const rect = ref.current?.getBoundingClientRect()
        if (!rect) return
        setSpot({ x: e.clientX - rect.left, y: e.clientY - rect.top, on: true })
      }}
      onMouseLeave={() => setSpot((s) => ({ ...s, on: false }))}
      className={cn(
        'relative overflow-hidden rounded-2xl border border-border-strong bg-card p-6 shadow-[var(--xi-highlight)] transition-colors hover:border-brand/50',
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
  const navigate = useNavigate()
  const isDark = theme === 'dark'

  const [paletteOpen, setPaletteOpen] = useState(false)
  const [promptIdx, setPromptIdx] = useState(0)
  const [judgeIdx, setJudgeIdx] = useState(0)
  const [traceIdx, setTraceIdx] = useState(4)
  const [hintIdx, setHintIdx] = useState(0)
  const [planIdx, setPlanIdx] = useState(1)
  const [copiedMcp, setCopiedMcp] = useState(false)
  const [filter, setFilter] = useState<'all' | 'easy' | 'medium' | 'hard'>('all')
  const [logoHover, setLogoHover] = useState(false)

  const currentJudge = JUDGE_STATES[judgeIdx]
  const currentPlan = PLAN_MODES[planIdx]

  const { scrollYProgress } = useScroll()
  const navProgress = useSpring(scrollYProgress, { stiffness: 280, damping: 32, restDelta: 0.001 })

  const stageRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress: stageProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'center center'],
  })
  const stageScale = useSpring(useTransform(stageProgress, [0, 1], [0.95, 1]), {
    stiffness: 220,
    damping: 30,
  })
  const stageY = useSpring(useTransform(stageProgress, [0, 1], [22, 0]), {
    stiffness: 220,
    damping: 30,
  })

  const filteredProblems = PROBLEMS.filter((p) => filter === 'all' || p.difficulty === filter)

  const handleCopyMcp = () => {
    navigator.clipboard?.writeText(MCP_CONFIG).catch(() => {})
    setCopiedMcp(true)
    window.setTimeout(() => setCopiedMcp(false), 1600)
  }

  return (
    <div className="min-h-[100dvh] bg-canvas text-text-primary transition-colors duration-200">
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />

      {/* Calm, Claude Night sticky header */}
      <header className="sticky top-0 z-40 border-b border-border bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1180px] items-center justify-between gap-3 px-5">
          <Link
            to="/"
            onMouseEnter={() => setLogoHover(true)}
            onMouseLeave={() => setLogoHover(false)}
            className="inline-flex shrink-0 items-center gap-2 text-[15px] font-semibold tracking-[-0.02em] text-text-primary"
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
              whileTap={{ scale: 0.9, rotate: 18 }}
              onClick={toggleTheme}
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-border-strong bg-card text-text-secondary transition-colors hover:text-text-primary"
            >
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </motion.button>
            <motion.div whileTap={{ scale: 0.96 }}>
              <Link
                to={isSignedIn ? '/dashboard' : '/auth/register'}
                className="inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-md bg-cta px-3.5 text-[13px] font-semibold text-cta-fg transition-colors hover:bg-cta-hover"
              >
                Start practising
              </Link>
            </motion.div>
          </div>
        </div>
        <motion.div
          style={{ scaleX: navProgress, transformOrigin: '0% 50%' }}
          className="h-[2px] w-full bg-brand opacity-85"
          aria-hidden="true"
        />
      </header>

      <main>
        {/* 1. HERO: Claude Night editorial serenity + interactive prompt bar + Query X-ray */}
        <section className="relative overflow-hidden px-5 pt-11 pb-20 sm:pt-16 sm:pb-24">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <GradientASCII
              lightMode={!isDark}
              colors={
                isDark
                  ? ['#0d0d0d', '#5c2d1e', '#d97757', '#ececec']
                  : ['#fcfbf8', '#f6dfd5', '#d97757', '#a95133']
              }
              shape="horizon"
              characters=" .:+xX"
              cellSize={20}
              density={isDark ? 0.5 : 0.3}
              glyphOpacity={isDark ? 0.24 : 0.12}
              gradientOpacity={isDark ? 0.32 : 0.16}
              glow={isDark ? 0.1 : 0}
              grain={0.025}
              flicker={0.06}
              flow={0.35}
              speed={0.28}
              mouseInteraction={true}
              scrambleRadius={0.12}
              clickEffect="none"
              intro={true}
            />
            <div
              className="absolute inset-x-0 bottom-0 h-52"
              style={{
                background: 'linear-gradient(to top, var(--bg-canvas), transparent)',
              }}
            />
          </div>

          <div className="relative z-10 mx-auto max-w-[1160px] text-center">
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.44, ease: EASE_OUT }}
              className="mx-auto max-w-[15ch] font-serif text-[clamp(2.75rem,6.2vw,4.75rem)] leading-[1.04] font-normal tracking-[-0.025em] text-text-primary"
            >
              See what your SQL actually does.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08, ease: EASE_OUT }}
              className="mx-auto mt-5 max-w-[52ch] text-[17px] leading-[1.6] text-text-secondary"
            >
              Practice PostgreSQL in an isolated sandbox, inspect execution plans, and get hints that never leak the answer.
            </motion.p>

            {/* Claude-style floating interactive prompt launcher */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.15, ease: EASE_OUT }}
              className="mx-auto mt-8 max-w-3xl overflow-hidden rounded-2xl border border-border-strong bg-card/95 p-1.5 text-left shadow-[var(--xi-shadow-panel)] backdrop-blur-md"
            >
              <div className="flex items-center justify-between gap-2 px-2.5 pt-1 pb-2">
                <div className="flex items-center gap-1 overflow-x-auto">
                  {HERO_PRESETS.map((preset, i) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setPromptIdx(i)}
                      className={cn(
                        'relative cursor-pointer whitespace-nowrap rounded-md px-2.5 py-1 font-mono text-xs transition-colors',
                        promptIdx === i
                          ? 'text-brand'
                          : 'text-text-secondary hover:text-text-primary'
                      )}
                    >
                      {promptIdx === i && (
                        <motion.span
                          layoutId="hero-preset-pill"
                          transition={SPRING}
                          className="absolute inset-0 rounded-md border border-brand-border bg-brand-muted"
                        />
                      )}
                      <span className="relative z-10">{preset.label}</span>
                    </button>
                  ))}
                </div>
                <span className="hidden shrink-0 font-mono text-xs text-text-muted sm:inline">
                  PostgreSQL 16
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-input px-3.5 py-3">
                <code className="min-w-0 flex-1 truncate font-mono text-[13px] text-text-primary">
                  <span className="mr-2 select-none text-brand">&gt;</span>
                  {HERO_PRESETS[promptIdx].sql}
                </code>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/dashboard')}
                  className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-cta px-3 font-mono text-xs font-medium text-cta-fg transition-colors hover:bg-cta-hover"
                >
                  <span>Run</span>
                  <CornerDownLeft size={12} />
                </motion.button>
              </div>
            </motion.div>

            {/* Scroll-to-expand live Query X-ray workbench */}
            <div ref={stageRef} className="mt-9">
              <motion.div
                style={{ scale: stageScale, y: stageY }}
                className="rounded-2xl border border-border-strong bg-card/85 p-1.5 text-left shadow-[var(--xi-shadow-panel)]"
              >
                <QueryXRay />
              </motion.div>
            </div>
          </div>
        </section>

        {/* 2. REAL BACKEND FEATURES BENTO */}
        <section className="mx-auto max-w-[1160px] border-t border-border px-5 py-20">
          <div className="mb-10 max-w-2xl">
            <h2 className="font-serif text-[clamp(2rem,3.6vw,3rem)] leading-[1.08] font-normal tracking-[-0.02em] text-text-primary">
              Built on a real judge, planner, and tutor.
            </h2>
            <p className="mt-3 text-[16px] leading-[1.6] text-text-secondary">
              Every card below mirrors an actual backend service in SQL Compass — click to inspect how it behaves.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* A: Precision Judge (judgeService.ts) */}
            <SpotlightCard className="lg:col-span-7">
              <div className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-text-primary">
                      Deterministic verdict judge
                    </h3>
                    <span className="font-mono text-xs text-text-muted">judgeService.ts</span>
                  </div>
                  <p className="mt-1.5 text-sm text-text-secondary">
                    Checks columns, row counts, exact types, and row order without ever leaking the reference query.
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-1 rounded-lg border border-border bg-subtle p-1 w-fit">
                  {JUDGE_STATES.map((st, i) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setJudgeIdx(i)}
                      className={cn(
                        'relative cursor-pointer rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors',
                        judgeIdx === i
                          ? st.ok
                            ? 'text-online'
                            : 'text-danger'
                          : 'text-text-secondary hover:text-text-primary'
                      )}
                    >
                      {judgeIdx === i && (
                        <motion.span
                          layoutId="judge-state-pill"
                          transition={SPRING}
                          className="absolute inset-0 rounded-md border border-border-strong bg-card"
                        />
                      )}
                      <span className="relative z-10">{st.label}</span>
                    </button>
                  ))}
                </div>

                <div className="mt-4 rounded-xl border border-border bg-input p-4">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentJudge.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16, ease: EASE_OUT }}
                      className="flex items-start gap-3"
                    >
                      {currentJudge.ok ? (
                        <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-online" />
                      ) : (
                        <AlertCircle size={18} className="mt-0.5 shrink-0 text-danger" />
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <code
                            className={cn(
                              'font-mono text-xs font-semibold',
                              currentJudge.ok ? 'text-online' : 'text-danger'
                            )}
                          >
                            {currentJudge.code}
                          </code>
                        </div>
                        <p className="mt-1 text-sm text-text-primary">{currentJudge.message}</p>
                        <p className="mt-1 font-mono text-xs text-text-muted">{currentJudge.detail}</p>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </SpotlightCard>

            {/* B: EXPLAIN Plan Inspector (executionService.ts) */}
            <SpotlightCard className="lg:col-span-5">
              <div className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-text-primary">
                      EXPLAIN plan cost
                    </h3>
                    <span className="font-mono text-xs text-text-muted">executionService.ts</span>
                  </div>
                  <p className="mt-1.5 text-sm text-text-secondary">
                    See whether PostgreSQL scanned the whole table or used an index.
                  </p>
                </div>

                <div className="mt-5 flex w-fit gap-1 rounded-lg border border-border bg-subtle p-1">
                  {PLAN_MODES.map((mode, i) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setPlanIdx(i)}
                      className={cn(
                        'relative cursor-pointer rounded-md px-3 py-1 font-mono text-xs font-medium transition-colors',
                        planIdx === i ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary'
                      )}
                    >
                      {planIdx === i && (
                        <motion.span
                          layoutId="plan-mode-pill"
                          transition={SPRING}
                          className="absolute inset-0 rounded-md border border-border-strong bg-card"
                        />
                      )}
                      <span className="relative z-10">{mode.label}</span>
                    </button>
                  ))}
                </div>

                <div className="mt-4 rounded-xl border border-border bg-input p-4">
                  <div className="mb-2 flex items-center justify-between font-mono text-xs">
                    <span className="text-text-secondary">Estimated total cost</span>
                    <span
                      className={cn(
                        'font-semibold tabular-nums',
                        currentPlan.tone === 'online' ? 'text-online' : 'text-warning'
                      )}
                    >
                      {currentPlan.cost.toFixed(1)}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-subtle">
                    <motion.div
                      animate={{ scaleX: currentPlan.cost / currentPlan.maxCost }}
                      transition={{ duration: 0.28, ease: EASE_OUT }}
                      className={cn(
                        'h-full w-full origin-left rounded-full',
                        currentPlan.tone === 'online' ? 'bg-online' : 'bg-warning'
                      )}
                    />
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-text-secondary">
                    {currentPlan.note}
                  </p>
                </div>
              </div>
            </SpotlightCard>

            {/* C: LangGraph Hint Tutor (hintGraph.ts) */}
            <SpotlightCard className="lg:col-span-7">
              <div className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-text-primary">
                      Leak-guarded hint graph
                    </h3>
                    <span className="font-mono text-xs text-text-muted">hintGraph.ts</span>
                  </div>
                  <p className="mt-1.5 text-sm text-text-secondary">
                    Classifies your actual error before drafting a nudge, then checks for answer leaks.
                  </p>
                </div>

                {/* Real LangGraph node trace */}
                <div className="mt-5 flex flex-wrap items-center gap-1.5">
                  {HINT_TRACE.map((node, i) => (
                    <div key={node.step} className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setTraceIdx(i)}
                        className={cn(
                          'cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs transition-colors',
                          traceIdx === i
                            ? 'border-brand-border bg-brand-muted text-brand'
                            : 'border-border bg-subtle text-text-secondary hover:text-text-primary'
                        )}
                      >
                        {node.step}
                      </button>
                      {i < HINT_TRACE.length - 1 && (
                        <ChevronRight size={12} className="text-text-subtle" />
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-4 rounded-xl border border-border bg-input p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Needle state={hintIdx === 2 ? 'correct' : 'idle'} size={18} />
                      <span className="font-mono text-xs text-text-muted">
                        Step: {HINT_TRACE[traceIdx].label}
                      </span>
                    </div>
                    <div className="flex gap-1">
                      {HINT_LEVELS.map((h, i) => (
                        <button
                          key={h.level}
                          type="button"
                          onClick={() => setHintIdx(i)}
                          aria-label={`Hint level ${h.level}`}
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
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={hintIdx}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16, ease: EASE_OUT }}
                    >
                      <div className="text-sm font-semibold text-text-primary">
                        {HINT_LEVELS[hintIdx].title}
                      </div>
                      <p className="mt-1 font-mono text-xs leading-relaxed text-text-secondary">
                        {HINT_LEVELS[hintIdx].body}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </SpotlightCard>

            {/* D: Real MCP Server (mcp/tools.ts) */}
            <SpotlightCard className="lg:col-span-5">
              <div id="mcp" className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-text-primary">
                      <Terminal size={16} className="text-brand" />
                      <span>Use inside Claude Code</span>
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
                  <p className="mt-1.5 text-sm text-text-secondary">
                    Built-in MCP server exposing 5 real tools directly to your editor.
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {MCP_TOOLS.map((tool) => (
                    <span
                      key={tool}
                      className="rounded border border-border bg-subtle px-2 py-0.5 font-mono text-xs text-text-secondary"
                    >
                      {tool}
                    </span>
                  ))}
                </div>

                <pre className="mt-4 overflow-x-auto rounded-xl border border-border bg-input p-3.5 font-mono text-xs leading-relaxed text-text-primary">
                  {MCP_CONFIG}
                </pre>
              </div>
            </SpotlightCard>
          </div>
        </section>

        {/* 3. LeetCode-inspired Problem Explorer (39 real seeded challenges) */}
        <section id="problems" className="mx-auto max-w-[1160px] border-t border-border px-5 py-20">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-[clamp(1.9rem,3.2vw,2.6rem)] leading-[1.1] font-normal tracking-[-0.02em] text-text-primary">
                39 seeded SQL challenges.
              </h2>
              <p className="mt-2 text-[15px] text-text-secondary">
                From basic SELECT filters to joins, aggregates, and subqueries.
              </p>
            </div>

            <div className="relative flex flex-wrap gap-1 rounded-lg border border-border bg-card p-1">
              {(['all', 'easy', 'medium', 'hard'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setFilter(lvl)}
                  className={cn(
                    'relative cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors',
                    filter === lvl ? 'text-brand' : 'text-text-secondary hover:text-text-primary'
                  )}
                >
                  {filter === lvl && (
                    <motion.span
                      layoutId="claude-filter-pill"
                      transition={SPRING}
                      className="absolute inset-0 rounded-md border border-brand-border bg-brand-muted"
                    />
                  )}
                  <span className="relative z-10">{lvl}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border-strong bg-card">
            <div className="divide-y divide-border">
              <AnimatePresence mode="popLayout">
                {filteredProblems.map((p) => (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16, ease: EASE_OUT }}
                  >
                    <Link
                      to="/dashboard"
                      className="group flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-subtle/70"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <span className="font-mono text-xs text-text-muted tabular-nums">
                          {p.id}
                        </span>
                        <span className="truncate text-[14.5px] font-medium text-text-primary transition-colors group-hover:text-brand">
                          {p.title}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <span className="hidden rounded border border-border bg-input px-2 py-0.5 font-mono text-xs text-text-secondary sm:inline">
                          {p.topic}
                        </span>
                        <span
                          className={cn(
                            'w-16 text-right font-mono text-xs capitalize',
                            p.difficulty === 'easy'
                              ? 'text-online'
                              : p.difficulty === 'medium'
                                ? 'text-warning'
                                : 'text-danger'
                          )}
                        >
                          {p.difficulty}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-xs text-brand opacity-0 transition-[opacity,transform] duration-150 group-hover:translate-x-0.5 group-hover:opacity-100">
                          <span className="hidden sm:inline">Solve</span>
                          <ArrowRight size={13} />
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            <div className="flex items-center justify-between border-t border-border bg-subtle/60 px-5 py-3 text-xs text-text-secondary">
              <span className="font-mono tabular-nums">
                Showing {filteredProblems.length} sample of 39 challenges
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
      </main>

      <footer className="border-t border-border bg-canvas">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-5 py-8 text-[13px] text-text-secondary">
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
