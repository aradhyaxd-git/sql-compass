import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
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
} from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { useAuth } from '@/context/AuthContext'
import GradientASCII from '@/components/ui/GradientASCII'
import Needle from '@/components/mascot/Needle'
import QueryXRay from '@/components/xray/QueryXRay'
import CommandPalette from '@/components/ui/CommandPalette'

const SPRING = { type: 'spring' as const, stiffness: 420, damping: 32, mass: 0.7 }
const EASE_OUT = [0.23, 1, 0.32, 1] as const

const HINTS = [
  {
    id: 'nudge',
    label: '1 · Nudge',
    title: 'Check when the filter runs',
    body: 'You are filtering rows before the groups exist. Ask which SQL clause filters groups after AVG() finishes.',
  },
  {
    id: 'concept',
    label: '2 · Concept',
    title: 'WHERE vs HAVING',
    body: 'WHERE filters individual rows before GROUP BY. HAVING filters grouped summaries after GROUP BY.',
  },
  {
    id: 'structure',
    label: '3 · Structure',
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
        className="group relative flex h-full flex-col justify-between gap-3 overflow-hidden rounded-xl border border-border bg-card p-4 transition-[border-color,transform] duration-150 hover:border-brand active:scale-[0.99]"
      >
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: spot.on ? 1 : 0,
            background: `radial-gradient(200px circle at ${spot.x}px ${spot.y}px, var(--brand-light), transparent 70%)`,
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
        <div className="relative z-10 flex items-center justify-between font-mono text-[12px] text-text-muted">
          <span>{topic}</span>
          <span>{level}</span>
        </div>
      </Link>
    </motion.div>
  )
}

export default function Landing() {
  const { theme, toggleTheme } = useTheme()
  const { isSignedIn } = useAuth()
  const isDark = theme === 'dark'

  const [paletteOpen, setPaletteOpen] = useState(false)
  const [fixed, setFixed] = useState(false)
  const [hintIdx, setHintIdx] = useState(0)
  const [levelFilter, setLevelFilter] = useState<'All' | 'Foundations' | 'Intermediate' | 'Advanced'>('All')
  const [logoHover, setLogoHover] = useState(false)

  // Scroll-progress hairline on nav
  const { scrollYProgress } = useScroll()
  const navProgress = useSpring(scrollYProgress, { stiffness: 280, damping: 32, restDelta: 0.001 })

  // Scroll-to-expand hero Query X-ray stage
  const stageRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress: stageProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'center center'],
  })
  const stageScale = useSpring(useTransform(stageProgress, [0, 1], [0.93, 1]), {
    stiffness: 220,
    damping: 30,
  })
  const stageY = useSpring(useTransform(stageProgress, [0, 1], [28, 0]), {
    stiffness: 220,
    damping: 30,
  })

  const filteredProblems = PROBLEMS.filter(
    (p) => levelFilter === 'All' || p.level === levelFilter
  )

  return (
    <div className="min-h-[100dvh] bg-canvas text-text-primary transition-colors duration-200">
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />

      {/* Top nav — 100% theme-aware, working Light & Dark */}
      <header className="sticky top-0 z-40 border-b border-border bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-3 px-5">
          <Link
            to="/"
            onMouseEnter={() => setLogoHover(true)}
            onMouseLeave={() => setLogoHover(false)}
            className="inline-flex shrink-0 items-center gap-2 text-[15px] font-semibold tracking-[-0.02em] text-text-primary"
          >
            <Needle state={logoHover ? 'correct' : 'idle'} size={22} />
            <span>SQL Compass</span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-6 text-[13px] font-medium text-text-secondary md:flex">
            <Link to="/dashboard" className="transition-colors hover:text-text-primary">Problems</Link>
            <Link to="/xray" className="transition-colors hover:text-text-primary">Query X-ray</Link>
            <a href="#hints" className="transition-colors hover:text-text-primary">Hints</a>
          </nav>

          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
              className="hidden h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border-strong bg-card px-2.5 font-mono text-[12px] text-text-secondary transition-colors hover:text-text-primary sm:inline-flex"
            >
              ⌘K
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
        {/* 1. Hero with theme-aware interactive shader backdrop */}
        <section className="relative overflow-hidden px-5 pt-16 pb-16 sm:pt-24 sm:pb-24">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <GradientASCII
              lightMode={!isDark}
              colors={
                isDark
                  ? ['#0b0d10', '#115e59', '#2dd4bf', '#cbd5e1']
                  : ['#ffffff', '#ccfbf1', '#14b8a6', '#0f766e']
              }
              shape="horizon"
              characters=" .:+xX0"
              cellSize={18}
              density={isDark ? 0.62 : 0.45}
              glyphOpacity={isDark ? 0.34 : 0.22}
              gradientOpacity={isDark ? 0.36 : 0.18}
              glow={isDark ? 0.12 : 0}
              grain={0.03}
              flicker={0.08}
              flow={0.4}
              speed={0.32}
              mouseInteraction={true}
              scrambleRadius={0.12}
              clickEffect="none"
              intro={true}
            />
            <div
              className="absolute inset-x-0 bottom-0 h-44"
              style={{
                background: 'linear-gradient(to top, var(--bg-canvas), transparent)',
              }}
            />
          </div>

          <div className="relative z-10 mx-auto max-w-[1160px] text-center">
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, ease: EASE_OUT }}
              className="mx-auto max-w-[16ch] text-[clamp(2.6rem,5.8vw,4.4rem)] leading-[1.05] font-semibold tracking-[-0.04em] text-text-primary"
            >
              Learn SQL by watching it run.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.44, delay: 0.08, ease: EASE_OUT }}
              className="mx-auto mt-5 max-w-[52ch] text-[17px] leading-[1.6] text-text-secondary"
            >
              Write real queries in your browser, step through every clause, and get unstuck with hints that never spoil the answer.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15, ease: EASE_OUT }}
              className="mt-8 flex flex-wrap items-center justify-center gap-3"
            >
              <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.96 }} transition={SPRING}>
                <Link
                  to={isSignedIn ? '/dashboard' : '/auth/register'}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-cta px-6 text-[14px] font-semibold text-cta-fg transition-colors hover:bg-cta-hover"
                >
                  <span>Start practising</span>
                  <ArrowRight size={15} />
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.96 }} transition={SPRING}>
                <Link
                  to="/xray"
                  className="inline-flex h-11 items-center rounded-lg border border-border-strong bg-elevated px-5 text-[14px] font-medium text-text-primary transition-colors hover:bg-subtle"
                >
                  Try the X-ray
                </Link>
              </motion.div>
            </motion.div>

            {/* Scroll-to-expand Query X-ray centerpiece */}
            <div ref={stageRef} className="mt-14">
              <motion.div
                style={{ scale: stageScale, y: stageY }}
                className="text-left"
              >
                <QueryXRay />
              </motion.div>
            </div>
          </div>
        </section>

        {/* 2. Interactive moment: See why a query breaks */}
        <section className="mx-auto max-w-[1160px] border-t border-border px-5 py-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-[clamp(1.75rem,3vw,2.4rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-text-primary">
                See why a query breaks.
              </h2>
              <p className="mt-2 max-w-[52ch] text-[16px] leading-[1.6] text-text-secondary">
                Most SQL mistakes happen because clauses run in a different order than you write them. Try fixing this one.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Needle state={fixed ? 'correct' : 'wrong'} size={28} />
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => setFixed((f) => !f)}
                className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-border-strong bg-elevated px-4 text-[13px] font-medium text-text-primary transition-colors hover:border-brand"
              >
                <RotateCcw size={14} className={`transition-transform duration-300 ${fixed ? '-rotate-180' : 'rotate-0'}`} />
                <span>{fixed ? 'Break it again' : 'Fix it'}</span>
              </motion.button>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border-strong bg-card shadow-md">
            <div
              className="border-b border-border px-5 py-5 font-mono text-[14.5px] leading-[1.8]"
              style={{ background: 'var(--xi-recessed)' }}
            >
              <div>
                <span style={{ color: 'var(--xi-kw)' }}>SELECT </span>
                department, <span style={{ color: 'var(--xi-fn)' }}>ROUND</span>(<span style={{ color: 'var(--xi-fn)' }}>AVG</span>(salary), <span style={{ color: 'var(--xi-num)' }}>2</span>)
              </div>
              <div><span style={{ color: 'var(--xi-kw)' }}>FROM </span>employees</div>
              <AnimatePresence mode="wait">
                {fixed ? (
                  <motion.div
                    key="fixed"
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 6 }}
                    transition={{ duration: 0.18, ease: EASE_OUT }}
                  >
                    <div><span style={{ color: 'var(--xi-kw)' }}>GROUP BY </span>department</div>
                    <div
                      className="-ml-2 rounded-r border-l-[3px] pl-2"
                      style={{ borderColor: 'var(--xi-accent)', background: 'var(--xi-accent-soft)' }}
                    >
                      <span style={{ color: 'var(--xi-kw)' }}>HAVING </span>
                      <span style={{ color: 'var(--xi-fn)' }}>AVG</span>(salary) &gt; <span style={{ color: 'var(--xi-num)' }}>65000</span>;
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="broken"
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 6 }}
                    transition={{ duration: 0.18, ease: EASE_OUT }}
                  >
                    <div
                      className="-ml-2 rounded-r border-l-[3px] pl-2"
                      style={{ borderColor: 'var(--xi-error)', background: 'var(--xi-error-soft)' }}
                    >
                      <span style={{ color: 'var(--xi-kw)' }}>WHERE </span>
                      <span style={{ color: 'var(--xi-fn)' }}>AVG</span>(salary) &gt; <span style={{ color: 'var(--xi-num)' }}>65000</span>
                    </div>
                    <div><span style={{ color: 'var(--xi-kw)' }}>GROUP BY </span>department;</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={fixed ? 'ok' : 'err'}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: EASE_OUT }}
                className="flex items-center gap-2 px-5 py-3.5 text-[14px] font-medium"
                style={{ color: fixed ? 'var(--brand-primary)' : 'var(--status-danger)' }}
              >
                {fixed ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                <span>
                  {fixed
                    ? 'Works. HAVING runs after groups are built.'
                    : 'Fails. WHERE cannot check AVG() before GROUP BY runs.'}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* 3. Interactive moment: Hints that nudge, not spoil */}
        <section id="hints" className="mx-auto max-w-[1160px] border-t border-border px-5 py-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-[clamp(1.75rem,3vw,2.4rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-text-primary">
                Stuck? Get a nudge, not the answer.
              </h2>
              <p className="mt-2 max-w-[52ch] text-[16px] leading-[1.6] text-text-secondary">
                Ask for a hint one level at a time so you actually learn the pattern before your next interview.
              </p>
            </div>

            <div className="relative flex gap-1 rounded-lg border border-border bg-card p-1">
              {HINTS.map((h, i) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => setHintIdx(i)}
                  className={`relative cursor-pointer rounded-md px-3 py-1.5 font-mono text-[12px] font-medium transition-colors ${
                    hintIdx === i ? 'text-brand' : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {hintIdx === i && (
                    <motion.span
                      layoutId="landing-hint-pill"
                      transition={SPRING}
                      className="absolute inset-0 rounded-md border border-brand-border bg-brand-light"
                    />
                  )}
                  <span className="relative z-10">{h.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border-strong bg-card p-6 shadow-md sm:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={hintIdx}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: EASE_OUT }}
                className="flex items-start gap-4"
              >
                <Needle state={hintIdx === 2 ? 'correct' : 'idle'} size={28} className="mt-0.5 shrink-0" />
                <div>
                  <div className="text-[16px] font-semibold text-text-primary">{HINTS[hintIdx].title}</div>
                  <p className="mt-1.5 max-w-[60ch] font-mono text-[14.5px] leading-[1.65] text-text-secondary">
                    {HINTS[hintIdx].body}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* 4. Drill real interview problems */}
        <section className="mx-auto max-w-[1160px] border-t border-border px-5 py-20">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-[clamp(1.75rem,3vw,2.4rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-text-primary">
                39 problems interviews actually ask.
              </h2>
              <p className="mt-2 text-[16px] text-text-secondary">
                From your first SELECT to joins, subqueries, and window functions.
              </p>
            </div>

            <div className="relative flex flex-wrap gap-1 rounded-lg border border-border bg-card p-1">
              {(['All', 'Foundations', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={`relative cursor-pointer rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                    levelFilter === lvl ? 'text-brand' : 'text-text-secondary hover:text-text-primary'
                  }`}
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
        </section>

        {/* 5. Closing shader CTA */}
        <section className="mx-auto max-w-[1160px] px-5 pt-4 pb-20">
          <div className="relative overflow-hidden rounded-3xl border border-border-strong bg-card px-6 py-20 text-center">
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <GradientASCII
                lightMode={!isDark}
                colors={
                  isDark
                    ? ['#12151b', '#115e59', '#2dd4bf', '#99f6e4']
                    : ['#f6f7f9', '#ccfbf1', '#14b8a6', '#0f766e']
                }
                shape="rise"
                characters=" .:+xX"
                cellSize={20}
                density={isDark ? 0.5 : 0.35}
                glyphOpacity={isDark ? 0.28 : 0.18}
                gradientOpacity={isDark ? 0.36 : 0.18}
                glow={isDark ? 0.08 : 0}
                grain={0.03}
                speed={0.22}
                mouseInteraction={false}
                clickEffect="none"
                intro={false}
              />
            </div>
            <div className="relative z-10">
              <h2 className="text-[clamp(1.9rem,3.6vw,2.9rem)] leading-[1.08] font-semibold tracking-[-0.035em] text-text-primary">
                Start your first query.
              </h2>
              <p className="mx-auto mt-3 max-w-[44ch] text-[16px] text-text-secondary">
                No database setup. Open a problem and start writing SQL immediately.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.96 }} transition={SPRING}>
                  <Link
                    to={isSignedIn ? '/dashboard' : '/auth/register'}
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-cta px-6 text-[14px] font-semibold text-cta-fg transition-colors hover:bg-cta-hover"
                  >
                    <span>Start practising</span>
                    <ArrowRight size={15} />
                  </Link>
                </motion.div>
                <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.96 }} transition={SPRING}>
                  <Link
                    to="/dashboard"
                    className="inline-flex h-11 items-center rounded-lg border border-border-strong bg-elevated px-5 text-[14px] font-medium text-text-primary transition-colors hover:bg-subtle"
                  >
                    Browse 39 problems
                  </Link>
                </motion.div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-canvas">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-5 py-7 text-[13px] text-text-secondary">
          <div className="inline-flex items-center gap-2 font-medium text-text-primary">
            <Needle state="idle" size={18} />
            <span>SQL Compass</span>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-5">
            <Link to="/dashboard" className="hover:text-text-primary">Problems</Link>
            <Link to="/xray" className="hover:text-text-primary">Query X-ray</Link>
            <Link to="/profile" className="hover:text-text-primary">Progress</Link>
            <a href="https://github.com/aradhyaxd-git/sql-compass" target="_blank" rel="noreferrer" className="hover:text-text-primary">GitHub</a>
            <Link to="/privacy" className="hover:text-text-primary">Privacy</Link>
            <Link to="/terms" className="hover:text-text-primary">Terms</Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
