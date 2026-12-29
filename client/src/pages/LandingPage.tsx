import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion'
import { Sun, Moon, ShieldAlert, RotateCcw, CheckCircle2, ArrowRight } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { useAuth } from '@/context/AuthContext'
import Needle from '@/components/mascot/Needle'
import QueryXRay from '@/components/xray/QueryXRay'
import CommandPalette from '@/components/ui/CommandPalette'

const SPRING = { type: 'spring' as const, stiffness: 420, damping: 32, mass: 0.7 }
const EASE_OUT = [0.23, 1, 0.32, 1] as const

const REAL_CHALLENGES = [
  { title: 'List All Employees', concept: 'SELECT', difficulty: 'Foundations' },
  { title: 'Find High Earners', concept: 'WHERE', difficulty: 'Foundations' },
  { title: 'Department Headcount', concept: 'GROUP BY', difficulty: 'Foundations' },
  { title: 'Average Salary by Department', concept: 'HAVING', difficulty: 'Intermediate' },
  { title: 'Most Recent Hires', concept: 'LIMIT', difficulty: 'Foundations' },
  { title: 'Second Highest Salary', concept: 'Subquery', difficulty: 'Advanced' },
  { title: 'Employees Without Managers', concept: 'IS NULL', difficulty: 'Foundations' },
  { title: 'Salary Band Classification', concept: 'CASE WHEN', difficulty: 'Intermediate' },
  { title: 'Top Customers by Revenue', concept: 'JOIN', difficulty: 'Intermediate' },
  { title: 'Customers With No Orders', concept: 'LEFT JOIN', difficulty: 'Intermediate' },
  { title: 'Monthly Revenue Trend', concept: 'EXTRACT', difficulty: 'Advanced' },
  { title: 'Average Order Value per City', concept: 'HAVING', difficulty: 'Intermediate' },
]

const HINT_LEVELS = [
  {
    level: 1,
    label: '1 of 3',
    text: 'Check which clause filters groups after AVG(salary) is computed rather than filtering individual employee rows.',
  },
  {
    level: 2,
    label: '2 of 3',
    text: 'Use GROUP BY department first, then place the aggregate condition inside HAVING instead of WHERE.',
  },
  {
    level: 3,
    label: '3 of 3',
    text: 'Keep ROUND(AVG(salary), 2) AS average_salary in SELECT and filter the grouped average with HAVING AVG(salary) > 65000.',
  },
]

const TRACE_NODES = [
  'judge',
  'classify_error',
  'pick_level',
  'generate_hint',
  'leak_guard',
  'respond',
]

function SpotlightCard({
  title,
  concept,
  difficulty,
}: {
  title: string
  concept: string
  difficulty: string
}) {
  const ref = useRef<HTMLAnchorElement>(null)
  const [spot, setSpot] = useState({ x: 0, y: 0, active: false })

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
    >
      <Link
        ref={ref}
        to="/dashboard"
        onMouseMove={(e) => {
          const rect = ref.current?.getBoundingClientRect()
          if (!rect) return
          setSpot({ x: e.clientX - rect.left, y: e.clientY - rect.top, active: true })
        }}
        onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
        className="group relative flex h-full flex-col justify-between gap-2 overflow-hidden rounded-lg border border-border bg-card p-4 transition-[border-color,transform] duration-[150ms] ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-brand active:scale-[0.99]"
        style={{ boxShadow: 'var(--xi-highlight)' }}
      >
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: spot.active ? 1 : 0,
            background: `radial-gradient(220px circle at ${spot.x}px ${spot.y}px, var(--xi-accent-soft), transparent 70%)`,
          }}
          aria-hidden="true"
        />
        <div className="relative z-10 flex items-start justify-between gap-2">
          <span className="text-[15px] font-medium text-text-primary transition-colors duration-150 group-hover:text-brand">
            {title}
          </span>
          <ArrowRight
            size={14}
            className="mt-1 shrink-0 -translate-x-1 text-brand opacity-0 transition-[opacity,transform] duration-150 group-hover:translate-x-0 group-hover:opacity-100"
          />
        </div>
        <div className="relative z-10 flex items-center justify-between font-mono text-[13px] text-text-secondary">
          <span>{concept}</span>
          <span>{difficulty}</span>
        </div>
      </Link>
    </motion.div>
  )
}

export default function Landing() {
  const { theme, toggleTheme } = useTheme()
  const { isSignedIn } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [fixed, setFixed] = useState(false)
  const [hintLevel, setHintLevel] = useState(0)
  const [sandboxMode, setSandboxMode] = useState<'drop' | 'rollback'>('drop')
  const [diffFilter, setDiffFilter] = useState<'All' | 'Foundations' | 'Intermediate' | 'Advanced'>('All')
  const [logoHovered, setLogoHovered] = useState(false)

  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 280, damping: 32, restDelta: 0.001 })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const visibleChallenges = REAL_CHALLENGES.filter(
    (c) => diffFilter === 'All' || c.difficulty === diffFilter
  )

  return (
    <div className="min-h-[100dvh] bg-canvas text-text-primary">
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />

      {/* 1. Floating Nav (condenses on scroll + thin scroll-linked progress hairline) */}
      <header
        className="sticky top-0 z-40 px-4 pt-3 transition-[padding] duration-[180ms]"
        style={{ paddingTop: scrolled ? '8px' : '14px' }}
      >
        <div
          className="relative mx-auto flex max-w-[1060px] items-center justify-between gap-2 overflow-hidden rounded-full border border-border-strong bg-card px-3.5 transition-[height,box-shadow] duration-[180ms] sm:gap-4 sm:px-5"
          style={{
            height: scrolled ? '48px' : '54px',
            boxShadow: 'var(--xi-highlight), var(--xi-shadow-panel)',
          }}
        >
          <Link
            to="/"
            onMouseEnter={() => setLogoHovered(true)}
            onMouseLeave={() => setLogoHovered(false)}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-[15px] font-medium text-text-primary"
          >
            <Needle state={logoHovered ? 'correct' : 'idle'} size={22} />
            <span>SQL Compass</span>
          </Link>

          <nav aria-label="Primary navigation" className="flex shrink-0 items-center gap-2 sm:gap-5">
            <Link to="/dashboard" className="hidden text-[13px] whitespace-nowrap text-text-secondary transition-colors duration-150 hover:text-text-primary sm:inline">
              Challenges
            </Link>
            <Link to="/xray" className="hidden text-[13px] whitespace-nowrap text-text-secondary transition-colors duration-150 hover:text-text-primary sm:inline">
              X-ray
            </Link>
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => setPaletteOpen(true)}
              className="hidden cursor-pointer items-center gap-1.5 rounded border border-border-strong bg-subtle px-2 py-0.5 font-mono text-[13px] text-text-secondary transition-colors duration-150 hover:text-text-primary sm:inline-flex"
            >
              ⌘K
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.9, rotate: 18 }}
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border-strong text-text-secondary transition-colors duration-150 hover:text-text-primary"
            >
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            </motion.button>
            <motion.div whileTap={{ scale: 0.96 }}>
              <Link
                to={isSignedIn ? '/dashboard' : '/auth/register'}
                className="inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-full bg-cta px-3.5 text-[13px] font-semibold text-cta-fg transition-[background-color] duration-[120ms] hover:bg-cta-hover sm:px-4"
              >
                Start practising
              </Link>
            </motion.div>
          </nav>

          {/* Subtle scroll-progress rail along the bottom edge of the floating nav */}
          <motion.div
            style={{ scaleX, transformOrigin: '0% 50%', background: 'var(--xi-accent)' }}
            className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] opacity-70"
            aria-hidden="true"
          />
        </div>
      </header>

      <main className="mx-auto max-w-[1180px] px-5">
        {/* 2. Hero with orchestrated arrival + Query X-ray above the fold */}
        <section className="relative pt-12 pb-20 text-center sm:pt-16">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[520px]"
            style={{ background: 'var(--hero-glow)' }}
            aria-hidden="true"
          />
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
            className="relative z-10 mx-auto max-w-[16ch]"
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '56px',
              fontWeight: 450,
              fontOpticalSizing: 'auto',
              letterSpacing: '-0.01em',
              lineHeight: 1.1,
            }}
          >
            See what your query does.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: EASE_OUT }}
            className="relative z-10 mx-auto mt-4 max-w-[56ch] text-text-secondary"
            style={{ fontSize: '17px', lineHeight: 1.6 }}
          >
            Step through logical execution order on 39 real PostgreSQL challenges, with an AST-validated sandbox and progressive hints.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.14, ease: EASE_OUT }}
            className="relative z-10 mt-6 flex flex-wrap justify-center gap-3"
          >
            <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }} transition={SPRING}>
              <Link
                to={isSignedIn ? '/dashboard' : '/auth/register'}
                className="inline-flex h-10 items-center gap-2 rounded-md bg-cta px-5 text-[15px] font-semibold text-cta-fg transition-[background-color] duration-150 hover:bg-cta-hover"
              >
                <span>Start practising</span>
                <ArrowRight size={15} />
              </Link>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.2, ease: EASE_OUT }}
            className="relative z-10 mt-12 text-left"
          >
            <QueryXRay />
          </motion.div>
        </section>

        {/* 3. Fix a broken query */}
        <section className="border-t border-border py-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '36px', fontWeight: 450, lineHeight: 1.12 }}>
                Fix a broken query.
              </h2>
              <p className="mt-2 max-w-[56ch] text-text-secondary" style={{ fontSize: '17px', lineHeight: 1.6 }}>
                Real challenge: Average Salary by Department. WHERE runs before GROUP BY, so aggregates fail until moved to HAVING.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Needle state={fixed ? 'correct' : 'wrong'} size={28} />
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => setFixed((f) => !f)}
                className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-border-strong bg-card px-4 text-[13px] font-medium text-text-primary transition-colors duration-150 hover:border-brand hover:bg-subtle"
              >
                <RotateCcw size={14} className={`transition-transform duration-300 ${fixed ? '-rotate-180' : 'rotate-0'}`} />
                <span>{fixed ? 'Break it again' : 'Apply fix'}</span>
              </motion.button>
            </div>
          </div>

          <div
            className="overflow-hidden rounded-xl border border-border-strong bg-card"
            style={{ boxShadow: 'var(--xi-highlight), var(--xi-shadow-panel)' }}
          >
            <div
              className="border-b border-border px-5 py-4 font-mono"
              style={{ fontSize: '15px', lineHeight: 1.7, background: 'var(--xi-recessed)' }}
            >
              <div>
                <span style={{ color: 'var(--xi-kw)' }}>SELECT </span>
                department, <span style={{ color: 'var(--xi-fn)' }}>ROUND</span>(<span style={{ color: 'var(--xi-fn)' }}>AVG</span>(salary), <span style={{ color: 'var(--xi-num)' }}>2</span>) <span style={{ color: 'var(--xi-kw)' }}>AS </span>average_salary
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
                    <div style={{ borderLeft: '3px solid var(--xi-accent)', background: 'var(--xi-accent-soft)', paddingLeft: '10px', marginLeft: '-10px' }}>
                      <span style={{ color: 'var(--xi-kw)' }}>HAVING </span><span style={{ color: 'var(--xi-fn)' }}>AVG</span>(salary) &gt; <span style={{ color: 'var(--xi-num)' }}>65000</span>;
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
                    <div style={{ borderLeft: '3px solid var(--xi-error)', background: 'var(--xi-error-soft)', paddingLeft: '10px', marginLeft: '-10px' }}>
                      <span style={{ color: 'var(--xi-kw)' }}>WHERE </span><span style={{ color: 'var(--xi-fn)' }}>AVG</span>(salary) &gt; <span style={{ color: 'var(--xi-num)' }}>65000</span>
                    </div>
                    <div><span style={{ color: 'var(--xi-kw)' }}>GROUP BY </span>department;</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={fixed ? 'ok-msg' : 'err-msg'}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: EASE_OUT }}
                className="px-5 py-3.5 text-[15px]"
                style={{ color: fixed ? 'var(--xi-accent)' : 'var(--xi-error)' }}
              >
                {fixed ? (
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 size={16} />
                    Aggregate evaluated after GROUP BY. Matches reference structure.
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2">
                    <ShieldAlert size={16} />
                    PostgreSQL error: aggregate functions are not allowed in WHERE.
                  </span>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* 4. The tutor (real hintGraph.ts trace + sliding layoutId 1-2-3 stepper) */}
        <section className="border-t border-border py-20">
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '36px', fontWeight: 450, lineHeight: 1.12 }}>
            The tutor.
          </h2>
          <p className="mt-2 max-w-[56ch] text-text-secondary" style={{ fontSize: '17px', lineHeight: 1.6 }}>
            Built on a real LangGraph workflow with leak checking. Every node below exists in backend/src/graphs/hintGraph.ts.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-2 font-mono text-[13px]">
            {TRACE_NODES.map((node, i) => {
              const highlighted = (hintLevel === 0 && i === 1) || (hintLevel === 1 && i === 3) || (hintLevel === 2 && i === 4)
              return (
                <div key={node} className="flex items-center gap-2">
                  <motion.span
                    animate={{
                      borderColor: highlighted ? 'var(--xi-accent)' : 'var(--xi-rule-strong)',
                      backgroundColor: highlighted ? 'var(--xi-accent-soft)' : 'var(--xi-surface)',
                      color: highlighted ? 'var(--xi-accent)' : 'var(--xi-text)',
                    }}
                    transition={{ duration: 0.2, ease: EASE_OUT }}
                    className="rounded-md border px-3 py-1.5"
                  >
                    {node}
                  </motion.span>
                  {i < TRACE_NODES.length - 1 && <span className="text-text-secondary">→</span>}
                </div>
              )
            })}
          </div>

          <div className="mt-6 rounded-xl border border-border-strong bg-card p-6" style={{ boxShadow: 'var(--xi-highlight), var(--xi-shadow-panel)' }}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2.5 text-[15px] font-medium">
                <Needle state={hintLevel === 2 ? 'correct' : 'idle'} size={22} />
                <span>Hint level</span>
              </div>
              <div className="relative flex gap-1 rounded-lg bg-subtle p-1">
                {HINT_LEVELS.map((h, i) => (
                  <button
                    key={h.level}
                    type="button"
                    onClick={() => setHintLevel(i)}
                    className="relative cursor-pointer rounded-md px-3 py-1 font-mono text-[13px]"
                    style={{ color: hintLevel === i ? 'var(--xi-accent)' : 'var(--xi-secondary)' }}
                  >
                    {hintLevel === i && (
                      <motion.span
                        layoutId="hint-pill"
                        transition={SPRING}
                        className="absolute inset-0 rounded-md border"
                        style={{ background: 'var(--xi-accent-soft)', borderColor: 'var(--xi-accent)' }}
                      />
                    )}
                    <span className="relative z-10">{h.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <AnimatePresence mode="wait">
              <motion.p
                key={hintLevel}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: EASE_OUT }}
                className="border-l-2 border-brand pl-4 font-mono text-[15px] leading-[1.7] text-text-primary"
              >
                {HINT_LEVELS[hintLevel].text}
              </motion.p>
            </AnimatePresence>
          </div>
        </section>

        {/* 5. Safe sandbox */}
        <section className="border-t border-border py-20">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '36px', fontWeight: 450, lineHeight: 1.12 }}>
                Safe sandbox.
              </h2>
              <p className="mt-2 max-w-[56ch] text-text-secondary" style={{ fontSize: '17px', lineHeight: 1.6 }}>
                AST validation blocks destructive statements. Write challenges run inside ephemeral rollback transactions.
              </p>
            </div>
            <div className="relative flex gap-1 rounded-lg bg-subtle p-1">
              {[
                { id: 'drop' as const, label: 'Try DROP TABLE' },
                { id: 'rollback' as const, label: 'BEGIN · UPDATE · ROLLBACK' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSandboxMode(opt.id)}
                  className="relative cursor-pointer rounded-md px-3 py-1.5 text-[13px] font-medium"
                  style={{
                    color:
                      sandboxMode === opt.id
                        ? opt.id === 'drop'
                          ? 'var(--xi-error)'
                          : 'var(--xi-accent)'
                        : 'var(--xi-secondary)',
                  }}
                >
                  {sandboxMode === opt.id && (
                    <motion.span
                      layoutId="sandbox-pill"
                      transition={SPRING}
                      className="absolute inset-0 rounded-md border"
                      style={{
                        background: opt.id === 'drop' ? 'var(--xi-error-soft)' : 'var(--xi-accent-soft)',
                        borderColor: opt.id === 'drop' ? 'var(--xi-error)' : 'var(--xi-accent)',
                      }}
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div
            className="overflow-hidden rounded-xl border border-border-strong p-6 font-mono text-[15px] leading-[1.7]"
            style={{ background: 'var(--xi-recessed)', boxShadow: 'var(--xi-shadow-recessed)' }}
          >
            <AnimatePresence mode="wait">
              {sandboxMode === 'drop' ? (
                <motion.div
                  key="drop"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: EASE_OUT }}
                >
                  <div><span style={{ color: 'var(--xi-kw)' }}>SELECT </span><span style={{ color: 'var(--xi-fn)' }}>pg_sleep</span>(<span style={{ color: 'var(--xi-num)' }}>10</span>); <span style={{ color: 'var(--xi-kw)' }}>DROP TABLE </span>users;</div>
                  <div className="mt-3 text-[13px]" style={{ color: 'var(--xi-error)' }}>
                    Refused by AST sanitizer: multi-statement execution and blocked function pg_sleep are not permitted.
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="rollback"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: EASE_OUT }}
                >
                  <div><span style={{ color: 'var(--xi-kw)' }}>BEGIN</span>;</div>
                  <div><span style={{ color: 'var(--xi-kw)' }}>UPDATE </span>orders <span style={{ color: 'var(--xi-kw)' }}>SET </span>status = <span style={{ color: 'var(--xi-str)' }}>'archived'</span> <span style={{ color: 'var(--xi-kw)' }}>WHERE </span>id = <span style={{ color: 'var(--xi-num)' }}>104</span> <span style={{ color: 'var(--xi-kw)' }}>RETURNING </span>id, status;</div>
                  <div><span style={{ color: 'var(--xi-kw)' }}>ROLLBACK</span>;</div>
                  <div className="mt-3 text-[13px]" style={{ color: 'var(--xi-accent)' }}>
                    RETURNING output inspected cleanly. Transaction rolled back so shared tables stay untouched.
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* 6. Challenge map (pointer-following spotlight + layout filter) */}
        <section className="border-t border-border py-20">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '36px', fontWeight: 450, lineHeight: 1.12 }}>
                Challenge map.
              </h2>
              <p className="mt-2 text-text-secondary" style={{ fontSize: '17px', lineHeight: 1.6 }}>
                Showing a sample from the 39 seeded interview challenges.
              </p>
            </div>
            <div className="relative flex flex-wrap gap-1 rounded-lg bg-subtle p-1">
              {(['All', 'Foundations', 'Intermediate', 'Advanced'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDiffFilter(level)}
                  className="relative cursor-pointer rounded-md px-3 py-1 text-[13px] font-medium"
                  style={{ color: diffFilter === level ? 'var(--xi-accent)' : 'var(--xi-secondary)' }}
                >
                  {diffFilter === level && (
                    <motion.span
                      layoutId="map-filter-pill"
                      transition={SPRING}
                      className="absolute inset-0 rounded-md border"
                      style={{ background: 'var(--xi-accent-soft)', borderColor: 'var(--xi-accent)' }}
                    />
                  )}
                  <span className="relative z-10">{level}</span>
                </button>
              ))}
            </div>
          </div>

          <motion.div layout className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {visibleChallenges.map((c) => (
                <SpotlightCard
                  key={c.title}
                  title={c.title}
                  concept={c.concept}
                  difficulty={c.difficulty}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        </section>

        {/* 7. Close: empty editor with blinking cursor */}
        <section className="border-t border-border py-20 text-center">
          <div
            className="mx-auto max-w-[640px] rounded-xl border border-border-strong px-6 py-8 text-left font-mono text-[15px]"
            style={{ background: 'var(--xi-recessed)', boxShadow: 'var(--xi-shadow-recessed)' }}
          >
            <span style={{ color: 'var(--xi-kw)' }}>SELECT </span>
            <span className="cursor-blink inline-block h-[18px] w-[2px] align-middle" style={{ background: 'var(--xi-accent)' }} />
          </div>
          <div className="mt-7 flex justify-center">
            <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }} transition={SPRING}>
              <Link
                to={isSignedIn ? '/dashboard' : '/auth/register'}
                className="inline-flex h-11 items-center gap-2 rounded-md bg-cta px-6 text-[15px] font-semibold text-cta-fg transition-[background-color] duration-150 hover:bg-cta-hover"
              >
                <span>Start practising</span>
                <ArrowRight size={15} />
              </Link>
            </motion.div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 px-5 py-6 text-[13px] text-text-secondary">
          <div className="inline-flex items-center gap-2 font-medium text-text-primary">
            <Needle state="idle" size={18} />
            <span>SQL Compass</span>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-5">
            <Link to="/dashboard" className="transition-colors duration-150 hover:text-text-primary">Challenges</Link>
            <Link to="/profile" className="transition-colors duration-150 hover:text-text-primary">Progress</Link>
            <Link to="/xray" className="transition-colors duration-150 hover:text-text-primary">X-ray</Link>
            <Link to="/playground" className="transition-colors duration-150 hover:text-text-primary">Playground</Link>
            <a href="https://github.com/aradhyaxd-git/sql-compass" target="_blank" rel="noreferrer" className="transition-colors duration-150 hover:text-text-primary">GitHub</a>
            <Link to="/privacy" className="transition-colors duration-150 hover:text-text-primary">Privacy</Link>
            <Link to="/terms" className="transition-colors duration-150 hover:text-text-primary">Terms</Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
