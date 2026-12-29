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
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Command,
  CornerDownLeft,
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
  { label: 'Average salary by department', sql: 'SELECT department, ROUND(AVG(salary), 2) FROM employees GROUP BY department HAVING AVG(salary) > 65000;' },
  { label: 'Customers with no orders', sql: 'SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;' },
  { label: 'Second highest salary', sql: 'SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees);' },
]

const PIPELINE_STAGES = [
  { id: 'FROM', role: 'Load table', rows: '8 rows' },
  { id: 'WHERE', role: 'Filter rows', rows: '6 rows' },
  { id: 'GROUP BY', role: 'Build groups', rows: '3 groups' },
  { id: 'HAVING', role: 'Filter groups', rows: '2 groups' },
  { id: 'SELECT', role: 'Shape output', rows: '2 rows' },
]

const BUG_CASES = [
  {
    id: 'having',
    tab: 'HAVING',
    title: 'Aggregate inside WHERE',
    broken: 'WHERE AVG(salary) > 65000\nGROUP BY department;',
    fixed: 'GROUP BY department\nHAVING AVG(salary) > 65000;',
    brokenNote: 'Fails: aggregates cannot run in WHERE.',
    fixedNote: '2 groups match after grouping.',
  },
  {
    id: 'null',
    tab: 'NOT IN',
    title: 'NULL wipes out results',
    broken: 'WHERE id NOT IN (\n  SELECT manager_id FROM employees\n);',
    fixed: 'WHERE id NOT IN (\n  SELECT manager_id FROM employees\n  WHERE manager_id IS NOT NULL\n);',
    brokenNote: 'Returns 0 rows silently.',
    fixedNote: '5 non-managers returned.',
  },
  {
    id: 'left-join',
    tab: 'LEFT JOIN',
    title: 'WHERE kills unmatched rows',
    broken: 'LEFT JOIN orders o ON o.customer_id = c.id\nWHERE o.status = \'paid\';',
    fixed: 'LEFT JOIN orders o\n  ON o.customer_id = c.id AND o.status = \'paid\';',
    brokenNote: 'Drops customers with zero orders.',
    fixedNote: 'Preserves all customers.',
  },
]

const HINTS = [
  {
    id: 'nudge',
    label: '1',
    title: 'Check execution order',
    body: 'You are filtering rows before the groups exist. Which clause runs right after AVG() finishes?',
  },
  {
    id: 'concept',
    label: '2',
    title: 'WHERE vs HAVING',
    body: 'WHERE filters individual rows before GROUP BY. HAVING filters grouped summaries after GROUP BY.',
  },
  {
    id: 'structure',
    label: '3',
    title: 'Move the condition down',
    body: 'Keep GROUP BY department first, then write HAVING AVG(salary) > 65000 right below it.',
  },
]

const PROBLEMS = [
  { title: 'List All Employees', topic: 'SELECT', level: 'Foundations' },
  { title: 'Find High Earners', topic: 'WHERE', level: 'Foundations' },
  { title: 'Department Headcount', topic: 'GROUP BY', level: 'Foundations' },
  { title: 'Average Salary by Department', topic: 'HAVING', level: 'Intermediate' },
  { title: 'Most Recent Hires', topic: 'LIMIT', level: 'Foundations' },
  { title: 'Second Highest Salary', topic: 'Subquery', level: 'Advanced' },
  { title: 'Employees Without Managers', topic: 'IS NULL', level: 'Foundations' },
  { title: 'Salary Band Classification', topic: 'CASE WHEN', level: 'Intermediate' },
  { title: 'Top Customers by Revenue', topic: 'JOIN', level: 'Intermediate' },
  { title: 'Customers With No Orders', topic: 'LEFT JOIN', level: 'Intermediate' },
  { title: 'Monthly Revenue Trend', topic: 'EXTRACT', level: 'Advanced' },
  { title: 'Average Order Value per City', topic: 'HAVING', level: 'Intermediate' },
]

function ProblemCard({
  title,
  topic,
  level,
}: {
  title: string
  topic: string
  level: string
}) {
  const ref = useRef<HTMLAnchorElement>(null)
  const [spot, setSpot] = useState({ x: 0, y: 0, on: false })

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.18, ease: EASE_OUT }}
    >
      <Link
        ref={ref}
        to="/dashboard"
        onMouseMove={(e) => {
          const rect = ref.current?.getBoundingClientRect()
          if (!rect) return
          setSpot({ x: e.clientX - rect.left, y: e.clientY - rect.top, on: true })
        }}
        onMouseLeave={() => setSpot((s) => ({ ...s, on: false }))}
        className="group relative flex h-full flex-col justify-between gap-3 overflow-hidden rounded-xl border border-border bg-card p-4 shadow-[var(--xi-highlight)] transition-[border-color,transform] duration-150 hover:border-brand active:scale-[0.99]"
      >
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: spot.on ? 1 : 0,
            background: `radial-gradient(220px circle at ${spot.x}px ${spot.y}px, var(--brand-light), transparent 72%)`,
          }}
          aria-hidden="true"
        />
        <div className="relative z-10 flex items-start justify-between gap-2">
          <span className="text-[15px] font-medium text-text-primary transition-colors group-hover:text-brand">
            {title}
          </span>
          <ArrowRight
            size={14}
            className="mt-1 shrink-0 -translate-x-1 text-brand opacity-0 transition-[opacity,transform] duration-150 group-hover:translate-x-0 group-hover:opacity-100"
          />
        </div>
        <div className="relative z-10 flex items-center justify-between font-mono text-xs text-text-muted">
          <span className="rounded border border-border-subtle bg-subtle px-2 py-0.5 text-text-secondary">
            {topic}
          </span>
          <span>{level}</span>
        </div>
      </Link>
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
  const [pipelineIdx, setPipelineIdx] = useState(2)
  const [bugIdx, setBugIdx] = useState(0)
  const [fixed, setFixed] = useState(false)
  const [hintIdx, setHintIdx] = useState(0)
  const [levelFilter, setLevelFilter] = useState<'All' | 'Foundations' | 'Intermediate' | 'Advanced'>('All')
  const [logoHover, setLogoHover] = useState(false)

  const currentBug = BUG_CASES[bugIdx]
  const currentStage = PIPELINE_STAGES[pipelineIdx]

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
  const stageY = useSpring(useTransform(stageProgress, [0, 1], [24, 0]), {
    stiffness: 220,
    damping: 30,
  })

  const filteredProblems = PROBLEMS.filter(
    (p) => levelFilter === 'All' || p.level === levelFilter
  )

  return (
    <div className="min-h-[100dvh] bg-canvas text-text-primary transition-colors duration-200">
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />

      {/* Crisp sticky top bar */}
      <header className="sticky top-0 z-40 border-b border-border bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1220px] items-center justify-between gap-3 px-5">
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
            <a href="#features" className="transition-colors hover:text-text-primary">
              How it works
            </a>
            <a href="#problems" className="transition-colors hover:text-text-primary">
              Problems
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
              whileTap={{ scale: 0.9, rotate: 20 }}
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
          className="h-[2px] w-full bg-brand opacity-80"
          aria-hidden="true"
        />
      </header>

      <main>
        {/* 1. HERO: Editorial serif + Claude Code prompt bar + Shader halo + Live Query X-ray */}
        <section className="relative overflow-hidden px-5 pt-14 pb-20 sm:pt-20 sm:pb-24">
          {/* Subtle architectural grid rails */}
          <div
            className="pointer-events-none absolute inset-0 opacity-60"
            aria-hidden="true"
            style={{
              backgroundImage:
                'linear-gradient(to right, var(--border-subtle) 1px, transparent 1px), linear-gradient(to bottom, var(--border-subtle) 1px, transparent 1px)',
              backgroundSize: '64px 64px',
              maskImage: 'radial-gradient(ellipse 80% 65% at 50% 25%, black 25%, transparent 100%)',
            }}
          />

          {/* Interactive horizon shader backdrop */}
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <GradientASCII
              lightMode={!isDark}
              colors={
                isDark
                  ? ['#0b0d10', '#0f766e', '#2dd4bf', '#e2e8f0']
                  : ['#ffffff', '#ccfbf1', '#2dd4bf', '#0f766e']
              }
              shape="horizon"
              characters=" .:+xX0"
              cellSize={18}
              density={isDark ? 0.65 : 0.45}
              glyphOpacity={isDark ? 0.34 : 0.22}
              gradientOpacity={isDark ? 0.38 : 0.22}
              glow={isDark ? 0.14 : 0}
              grain={0.03}
              flicker={0.08}
              flow={0.42}
              speed={0.34}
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

          <div className="relative z-10 mx-auto max-w-[1180px] text-center">
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, ease: EASE_OUT }}
              className="mx-auto max-w-[16ch] font-serif text-[clamp(2.8rem,6.4vw,4.9rem)] leading-[1.03] font-normal tracking-[-0.025em] text-text-primary"
            >
              See what your SQL actually does.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.44, delay: 0.08, ease: EASE_OUT }}
              className="mx-auto mt-5 max-w-[52ch] text-[17px] leading-[1.6] text-text-secondary"
            >
              Write real PostgreSQL in your browser, step through every clause, and learn from hints that never spoil the answer.
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.14, ease: EASE_OUT }}
              className="mt-7 flex flex-wrap items-center justify-center gap-3"
            >
              <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.96 }} transition={SPRING}>
                <Link
                  to={isSignedIn ? '/dashboard' : '/auth/register'}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-cta px-6 text-sm font-semibold text-cta-fg transition-colors hover:bg-cta-hover"
                >
                  <span>Start practising</span>
                  <ArrowRight size={15} />
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.96 }} transition={SPRING}>
                <Link
                  to="/xray"
                  className="inline-flex h-11 items-center rounded-lg border border-border-strong bg-elevated px-5 text-sm font-medium text-text-primary transition-colors hover:bg-subtle"
                >
                  Open X-ray
                </Link>
              </motion.div>
            </motion.div>

            {/* Claude Code-inspired floating query bar */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.2, ease: EASE_OUT }}
              className="mx-auto mt-10 max-w-2xl overflow-hidden rounded-2xl border border-border-strong bg-card/95 p-1.5 text-left shadow-[var(--xi-shadow-panel)] backdrop-blur-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-1.5 pb-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {HERO_PRESETS.map((preset, i) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setPromptIdx(i)}
                      className={cn(
                        'cursor-pointer rounded-md px-2.5 py-1 font-mono text-xs transition-colors',
                        promptIdx === i
                          ? 'border border-brand-border bg-brand-muted text-brand'
                          : 'border border-transparent text-text-secondary hover:bg-subtle hover:text-text-primary'
                      )}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <span className="font-mono text-xs text-text-muted">PostgreSQL 16</span>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-input px-3.5 py-3">
                <code className="min-w-0 flex-1 truncate font-mono text-[13px] text-text-primary">
                  <span className="mr-2 select-none text-brand">&gt;</span>
                  {HERO_PRESETS[promptIdx].sql}
                </code>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-cta px-2.5 font-mono text-xs font-medium text-cta-fg transition-colors hover:bg-cta-hover"
                >
                  <span>Run</span>
                  <CornerDownLeft size={12} />
                </button>
              </div>
            </motion.div>

            {/* Scroll-to-expand live Query X-ray workbench */}
            <div ref={stageRef} className="mt-10">
              <motion.div
                style={{ scale: stageScale, y: stageY }}
                className="rounded-2xl border border-border-strong bg-card/85 p-1.5 text-left shadow-[var(--xi-shadow-panel)]"
              >
                <QueryXRay />
              </motion.div>
            </div>
          </div>
        </section>

        {/* 2. BENTO SHOWCASE (Playfield + React Bits craft bar, 100% SQL Compass) */}
        <section id="features" className="mx-auto max-w-[1180px] border-t border-border px-5 py-20">
          <div className="mb-10 max-w-2xl">
            <h2 className="font-serif text-[clamp(2rem,3.6vw,3rem)] leading-[1.08] font-normal tracking-[-0.02em] text-text-primary">
              Built like an instrument, not a worksheet.
            </h2>
            <p className="mt-3 text-[16px] leading-[1.6] text-text-secondary">
              Every piece of the interface helps you reason about how PostgreSQL actually transforms rows.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Bento A (Wide): Interactive execution pipeline node diagram */}
            <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-border-strong bg-card p-6 shadow-[var(--xi-highlight)] lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-text-primary">
                    Clause execution order
                  </h3>
                  <span className="rounded-md border border-brand-border bg-brand-muted px-2.5 py-0.5 font-mono text-xs text-brand tabular-nums">
                    {currentStage.id} · {currentStage.rows}
                  </span>
                </div>
                <p className="mt-1.5 max-w-[52ch] text-sm text-text-secondary">
                  SQL reads top-to-bottom but runs in logical order. Click any stage to trace what happens to your rows.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-2">
                {PIPELINE_STAGES.map((stage, i) => {
                  const active = i === pipelineIdx
                  return (
                    <div key={stage.id} className="flex items-center gap-2">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setPipelineIdx(i)}
                        className={cn(
                          'relative cursor-pointer rounded-xl border px-3.5 py-2.5 text-left transition-colors',
                          active
                            ? 'border-brand bg-brand-muted text-text-primary'
                            : 'border-border bg-elevated text-text-secondary hover:border-border-strong hover:text-text-primary'
                        )}
                      >
                        <div className={cn('font-mono text-xs font-semibold', active && 'text-brand')}>
                          {stage.id}
                        </div>
                        <div className="mt-0.5 text-xs text-text-muted">{stage.role}</div>
                      </motion.button>
                      {i < PIPELINE_STAGES.length - 1 && (
                        <ChevronRight
                          size={14}
                          className={cn(
                            'shrink-0 transition-colors',
                            i < pipelineIdx ? 'text-brand' : 'text-border-strong'
                          )}
                        />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Bento B (Narrow): Real Challenge Count Card (React Bits minimal stat craft) */}
            <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border-strong bg-card p-6 shadow-[var(--xi-highlight)] lg:col-span-5">
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32"
                aria-hidden="true"
                style={{
                  background: isDark
                    ? 'radial-gradient(ellipse 90% 80% at 50% 110%, rgba(45, 212, 191, 0.2), transparent 72%)'
                    : 'radial-gradient(ellipse 90% 80% at 50% 110%, rgba(15, 118, 110, 0.14), transparent 72%)',
                }}
              />
              <div className="relative z-10 flex items-center justify-between text-xs text-text-muted">
                <span className="font-mono">Seeded problems</span>
                <span className="font-mono">PostgreSQL 16</span>
              </div>
              <div className="relative z-10 my-6">
                <div className="font-display text-7xl leading-none font-semibold tracking-[-0.04em] text-text-primary tabular-nums">
                  39
                </div>
                <p className="mt-2 max-w-[30ch] text-sm text-text-secondary">
                  Real challenges spanning SELECT, joins, aggregates, subqueries, and window functions.
                </p>
              </div>
              <Link
                to="/dashboard"
                className="relative z-10 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-brand hover:underline"
              >
                <span>Open problem bank</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {/* Bento C (Wide): 3-Case Interactive SQL Bug Lab */}
            <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-border-strong bg-card p-6 shadow-[var(--xi-highlight)] lg:col-span-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-semibold text-text-primary">
                    Catch silent SQL traps
                  </h3>
                  <p className="mt-1 text-sm text-text-secondary">{currentBug.title}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Needle state={fixed ? 'correct' : 'wrong'} size={24} />
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setFixed((f) => !f)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border-strong bg-elevated px-3 text-xs font-medium text-text-primary transition-colors hover:border-brand"
                  >
                    <RotateCcw
                      size={12}
                      className={cn(
                        'transition-transform duration-300',
                        fixed ? '-rotate-180' : 'rotate-0'
                      )}
                    />
                    <span>{fixed ? 'Break it' : 'Fix it'}</span>
                  </motion.button>
                </div>
              </div>

              <div className="mb-3 inline-flex w-fit flex-wrap gap-1 rounded-lg border border-border bg-subtle p-1">
                {BUG_CASES.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setBugIdx(i)
                      setFixed(false)
                    }}
                    className={cn(
                      'relative cursor-pointer rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors',
                      bugIdx === i ? 'text-brand' : 'text-text-secondary hover:text-text-primary'
                    )}
                  >
                    {bugIdx === i && (
                      <motion.span
                        layoutId="bento-bug-pill"
                        transition={SPRING}
                        className="absolute inset-0 rounded-md border border-brand-border bg-card"
                      />
                    )}
                    <span className="relative z-10">{item.tab}</span>
                  </button>
                ))}
              </div>

              <div
                className="overflow-x-auto rounded-xl border border-border px-4 py-3.5 font-mono text-[13px] leading-[1.75] text-text-primary"
                style={{ background: 'var(--xi-recessed)' }}
              >
                <AnimatePresence mode="wait">
                  <motion.pre
                    key={`${currentBug.id}-${fixed ? 'fixed' : 'broken'}`}
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 4 }}
                    transition={{ duration: 0.16, ease: EASE_OUT }}
                    className="m-0 border-l-[3px] pl-3 font-mono whitespace-pre-wrap"
                    style={{ borderColor: fixed ? 'var(--xi-accent)' : 'var(--xi-error)' }}
                  >
                    {fixed ? currentBug.fixed : currentBug.broken}
                  </motion.pre>
                </AnimatePresence>
              </div>

              <div
                className={cn(
                  'mt-3 flex items-center gap-2 text-xs font-medium',
                  fixed ? 'text-brand' : 'text-danger'
                )}
              >
                {fixed ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                <span>{fixed ? currentBug.fixedNote : currentBug.brokenNote}</span>
              </div>
            </div>

            {/* Bento D (Narrow): 3-Level Hint Ladder */}
            <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-border-strong bg-card p-6 shadow-[var(--xi-highlight)] lg:col-span-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-text-primary">
                    Hints, not spoilers
                  </h3>
                  <div className="flex gap-1 rounded-lg border border-border bg-subtle p-1">
                    {HINTS.map((h, i) => (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => setHintIdx(i)}
                        aria-label={`Hint level ${h.label}`}
                        className={cn(
                          'relative h-6 w-7 cursor-pointer rounded font-mono text-xs font-semibold transition-colors',
                          hintIdx === i ? 'text-brand' : 'text-text-secondary hover:text-text-primary'
                        )}
                      >
                        {hintIdx === i && (
                          <motion.span
                            layoutId="bento-hint-pill"
                            transition={SPRING}
                            className="absolute inset-0 rounded border border-brand-border bg-card"
                          />
                        )}
                        <span className="relative z-10">{h.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <p className="mt-1.5 text-sm text-text-secondary">
                  Reveal one level at a time until the pattern clicks.
                </p>
              </div>

              <div className="mt-6 rounded-xl border border-border bg-elevated p-4">
                <div className="mb-3 h-[2px] w-full overflow-hidden rounded-full bg-subtle">
                  <motion.div
                    animate={{ scaleX: (hintIdx + 1) / HINTS.length }}
                    transition={{ duration: 0.24, ease: EASE_OUT }}
                    className="h-full w-full origin-left bg-brand"
                  />
                </div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={hintIdx}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16, ease: EASE_OUT }}
                  >
                    <div className="flex items-center gap-2">
                      <Needle state={hintIdx === 2 ? 'correct' : 'idle'} size={18} />
                      <span className="text-sm font-semibold text-text-primary">
                        {HINTS[hintIdx].title}
                      </span>
                    </div>
                    <p className="mt-2 font-mono text-xs leading-relaxed text-text-secondary">
                      {HINTS[hintIdx].body}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Problem index browser */}
        <section id="problems" className="mx-auto max-w-[1180px] border-t border-border px-5 py-20">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-[clamp(1.9rem,3.2vw,2.6rem)] leading-[1.1] font-normal tracking-[-0.02em] text-text-primary">
                Practice problems interviews actually ask.
              </h2>
              <p className="mt-2 text-[16px] text-text-secondary">
                Sample of 12 from the 39 seeded challenges.
              </p>
            </div>

            <div className="relative flex flex-wrap gap-1 rounded-lg border border-border bg-card p-1">
              {(['All', 'Foundations', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={cn(
                    'relative cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                    levelFilter === lvl ? 'text-brand' : 'text-text-secondary hover:text-text-primary'
                  )}
                >
                  {levelFilter === lvl && (
                    <motion.span
                      layoutId="problem-filter-pill"
                      transition={SPRING}
                      className="absolute inset-0 rounded-md border border-brand-border bg-brand-light"
                    />
                  )}
                  <span className="relative z-10">{lvl}</span>
                </button>
              ))}
            </div>
          </div>

          <motion.div layout className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filteredProblems.map((p) => (
                <ProblemCard key={p.title} {...p} />
              ))}
            </AnimatePresence>
          </motion.div>

          <div className="mt-6 flex items-center justify-between border-t border-border pt-5 text-sm">
            <span className="font-mono text-xs text-text-muted tabular-nums">
              {filteredProblems.length} shown of 39 total
            </span>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 font-medium text-brand hover:underline"
            >
              <span>Browse all 39</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </section>

        {/* 4. Closing shader CTA */}
        <section className="mx-auto max-w-[1180px] px-5 pt-4 pb-16">
          <div className="relative overflow-hidden rounded-3xl border border-border-strong bg-card px-6 py-20 text-center shadow-[var(--xi-shadow-panel)]">
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <GradientASCII
                lightMode={!isDark}
                colors={
                  isDark
                    ? ['#12151b', '#0f766e', '#2dd4bf', '#99f6e4']
                    : ['#f6f7f9', '#ccfbf1', '#2dd4bf', '#0f766e']
                }
                shape="rise"
                characters=" .:+xX"
                cellSize={20}
                density={isDark ? 0.55 : 0.36}
                glyphOpacity={isDark ? 0.3 : 0.2}
                gradientOpacity={isDark ? 0.38 : 0.2}
                glow={isDark ? 0.08 : 0}
                grain={0.03}
                speed={0.22}
                mouseInteraction={false}
                clickEffect="none"
                intro={false}
              />
            </div>
            <div className="relative z-10">
              <h2 className="font-serif text-[clamp(2.1rem,4vw,3.3rem)] leading-[1.06] font-normal tracking-[-0.025em] text-text-primary">
                Open the editor and write SQL.
              </h2>
              <p className="mx-auto mt-3 max-w-[44ch] text-[16px] text-text-secondary">
                No local database setup. Pick a problem and run your first query now.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.96 }} transition={SPRING}>
                  <Link
                    to={isSignedIn ? '/dashboard' : '/auth/register'}
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-cta px-6 text-sm font-semibold text-cta-fg transition-colors hover:bg-cta-hover"
                  >
                    <span>Start practising</span>
                    <ArrowRight size={15} />
                  </Link>
                </motion.div>
                <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.96 }} transition={SPRING}>
                  <Link
                    to="/dashboard"
                    className="inline-flex h-11 items-center rounded-lg border border-border-strong bg-elevated px-5 text-sm font-medium text-text-primary transition-colors hover:bg-subtle"
                  >
                    Browse 39 problems
                  </Link>
                </motion.div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer with subtle oversized typographic wordmark */}
      <footer className="overflow-hidden border-t border-border bg-canvas">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 px-5 py-8 text-[13px] text-text-secondary">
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
        <div
          aria-hidden="true"
          className="pointer-events-none mx-auto max-w-[1280px] select-none px-4 pb-2 text-center font-mono text-[clamp(3.2rem,13vw,10.5rem)] leading-[0.82] font-semibold tracking-[-0.04em] text-text-primary/[0.045]"
        >
          SQL COMPASS
        </div>
      </footer>
    </div>
  )
}
