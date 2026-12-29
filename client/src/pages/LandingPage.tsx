import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  Play,
  Database,
  ShieldCheck,
  ShieldAlert,
  Layers,
  GitBranch,
  Terminal,
  Sun,
  Moon,
} from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { useAuth } from '@/context/AuthContext'
import GradientASCII from '@/components/ui/GradientASCII'
import Needle from '@/components/mascot/Needle'
import QueryXRay from '@/components/xray/QueryXRay'
import CommandPalette from '@/components/ui/CommandPalette'

const SPRING = { type: 'spring' as const, stiffness: 420, damping: 32, mass: 0.7 }
const EASE_OUT = [0.23, 1, 0.32, 1] as const

const CATEGORIES = [
  { label: 'SELECT & WHERE', count: 'Foundations' },
  { label: 'JOIN & GROUP BY', count: 'Intermediate', active: true },
  { label: 'Window functions', count: 'Advanced' },
  { label: 'DML with RETURNING', count: 'Rollback' },
]

export default function Landing() {
  const { theme, toggleTheme } = useTheme()
  const { isSignedIn } = useAuth()
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [sandboxMode, setSandboxMode] = useState<'valid' | 'blocked'>('valid')
  const [activeHintNode, setActiveHintNode] = useState<'judge' | 'classify_error' | 'leak_guard'>('classify_error')
  const [showXRay, setShowXRay] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isDark = theme === 'dark'

  return (
    <div className="min-h-[100dvh] bg-[#09090b] text-[#fafafa] selection:bg-[#3fd0b6]/25 selection:text-[#3fd0b6]">
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />

      {/* Crisp minimal top bar (React Bits style) */}
      <header
        className={`sticky top-0 z-40 transition-[background-color,border-color] duration-200 ${
          scrolled
            ? 'border-b border-white/[0.08] bg-[#09090b]/85 backdrop-blur-md'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-14 max-w-[1220px] items-center justify-between gap-4 px-5 sm:px-7">
          <div className="flex items-center gap-5">
            <Link to="/" className="inline-flex shrink-0 items-center gap-2 text-[15px] font-semibold tracking-[-0.02em] text-white">
              <Needle state="correct" size={20} />
              <span>SQL Compass</span>
            </Link>
            <span className="hidden text-white/20 sm:inline">/</span>
            <nav aria-label="Primary navigation" className="hidden items-center gap-5 text-[13px] font-medium text-white/65 sm:flex">
              <Link to="/dashboard" className="transition-colors hover:text-white">Challenges</Link>
              <Link to="/xray" className="transition-colors hover:text-white">Query X-ray</Link>
              <Link to="/playground" className="transition-colors hover:text-white">Design System</Link>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden h-8 cursor-pointer items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-3 font-mono text-[12px] text-white/70 transition-colors hover:border-white/20 hover:text-white sm:inline-flex"
            >
              <span>⌘K</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.04] text-white/70 transition-colors hover:border-white/20 hover:text-white"
            >
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </button>
            <Link
              to={isSignedIn ? '/dashboard' : '/auth/register'}
              className="inline-flex h-8 shrink-0 items-center rounded-lg bg-white px-3.5 text-[13px] font-semibold text-[#09090b] transition-[background-color,transform] duration-150 hover:bg-white/90 active:scale-[0.97]"
            >
              Start practising
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* 1. Full-bleed atmospheric React Bits × Antigravity Hero */}
        <section className="relative overflow-hidden px-5 pt-16 pb-16 sm:pt-24 sm:pb-24">
          {/* Full-width live GradientASCII horizon backdrop */}
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <GradientASCII
              lightMode={false}
              colors={['#09090b', '#134e4a', '#14b8a6', '#d4d4d8']}
              shape="horizon"
              characters=" .:+xX0S8#@"
              cellSize={16}
              density={0.68}
              glyphOpacity={0.34}
              gradientOpacity={0.38}
              glow={0.18}
              grain={0.04}
              flicker={0.08}
              flow={0.4}
              speed={0.35}
              mouseInteraction={true}
              scrambleRadius={0.12}
              clickEffect="none"
              intro={true}
            />
            {/* Soft bottom vignette so hero transitions cleanly into the stage */}
            <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#09090b] to-transparent" />
          </div>

          <div className="relative z-10 mx-auto max-w-[1160px] text-center">
            {/* Release pill badge */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE_OUT }}
              className="mb-7 flex justify-center"
            >
              <Link
                to="/xray"
                className="group inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.05] px-1.5 py-1 pr-3 text-[13px] text-white/80 backdrop-blur-sm transition-colors hover:border-white/25 hover:text-white"
              >
                <span className="rounded-full bg-white px-2 py-0.5 text-[12px] font-semibold text-[#09090b]">
                  New
                </span>
                <span>Query X-ray</span>
                <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </motion.div>

            {/* Big crisp hero headline */}
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.06, ease: EASE_OUT }}
              className="mx-auto max-w-[18ch] text-[clamp(2.5rem,5.8vw,4.25rem)] leading-[1.06] font-semibold tracking-[-0.04em] text-white"
            >
              Master SQL by seeing what every query does.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12, ease: EASE_OUT }}
              className="mx-auto mt-5 max-w-[54ch] text-[16px] leading-[1.6] text-white/65 sm:text-[17px]"
            >
              39 interview challenges in an AST-validated PostgreSQL sandbox.
              Step through execution order and unlock leak-guarded AI hints.
            </motion.p>

            {/* Dual React Bits-style CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.18, ease: EASE_OUT }}
              className="mt-8 flex flex-wrap items-center justify-center gap-3"
            >
              <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }} transition={SPRING}>
                <Link
                  to={isSignedIn ? '/dashboard' : '/auth/register'}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-[14px] font-semibold text-[#09090b] transition-colors hover:bg-white/90"
                >
                  <span>Start practising</span>
                  <ArrowRight size={15} />
                </Link>
              </motion.div>
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                transition={SPRING}
                onClick={() => setShowXRay((v) => !v)}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-white/[0.14] bg-white/[0.06] px-5 text-[14px] font-medium text-white backdrop-blur-sm transition-colors hover:border-white/25 hover:bg-white/[0.1]"
              >
                <Play size={13} fill="currentColor" />
                <span>{showXRay ? 'Show dual preview' : 'Open interactive X-ray'}</span>
              </motion.button>
            </motion.div>

            {/* Single honest indicator */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.28, duration: 0.4 }}
              className="mt-5 inline-flex items-center gap-2 text-[13px] text-white/55"
            >
              <span className="h-2 w-2 rounded-full bg-[#3fd0b6]" />
              <span>39 seeded challenges · AST-hardened PostgreSQL · 3-level LangGraph tutor</span>
            </motion.div>

            {/* Framed dual-pane product stage (mirrors React Bits Hero.jsx + Terminal split!) */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.22, ease: EASE_OUT }}
              className="relative mx-auto mt-14 max-w-[1100px] overflow-hidden rounded-2xl border border-white/[0.1] bg-[#101012] p-4 text-left shadow-[0_32px_90px_-20px_rgba(0,0,0,0.9)] sm:p-6"
            >
              {/* Soft internal wave sheen */}
              <div
                className="pointer-events-none absolute inset-0 opacity-40"
                style={{
                  background:
                    'radial-gradient(60% 50% at 30% 0%, rgba(63,208,182,0.16), transparent 65%), radial-gradient(50% 45% at 85% 90%, rgba(255,255,255,0.06), transparent 65%)',
                }}
                aria-hidden="true"
              />

              <AnimatePresence mode="wait">
                {showXRay ? (
                  <motion.div
                    key="full-xray"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: EASE_OUT }}
                    className="relative z-10"
                  >
                    <QueryXRay />
                  </motion.div>
                ) : (
                  <motion.div
                    key="dual-stage"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: EASE_OUT }}
                    className="relative z-10 grid grid-cols-1 gap-4 lg:grid-cols-[1.25fr_1fr]"
                  >
                    {/* Left editor pane */}
                    <div className="overflow-hidden rounded-xl border border-white/[0.09] bg-[#0b0b0d]">
                      <div className="flex h-10 items-center justify-between border-b border-white/[0.08] px-4 text-[12px] text-white/60">
                        <span className="font-mono">top_customers.sql</span>
                        <span className="rounded bg-[#3fd0b6]/15 px-2 py-0.5 font-mono text-[#3fd0b6]">
                          PostgreSQL
                        </span>
                      </div>
                      <div className="p-5 font-mono text-[13.5px] leading-[1.8] text-white/90 sm:text-[14px]">
                        <div><span className="text-white/30 mr-4 select-none">1</span><span className="text-[#3fd0b6]">SELECT</span> c.name, <span className="text-[#e9b25f]">SUM</span>(o.total_amount) <span className="text-[#3fd0b6]">AS</span> total_spend</div>
                        <div><span className="text-white/30 mr-4 select-none">2</span><span className="text-[#3fd0b6]">FROM</span> customers c</div>
                        <div><span className="text-white/30 mr-4 select-none">3</span><span className="text-[#3fd0b6]">JOIN</span> orders o <span className="text-[#3fd0b6]">ON</span> c.id = o.customer_id</div>
                        <div className="rounded bg-[#3fd0b6]/10 border-l-2 border-[#3fd0b6] -ml-2 pl-2"><span className="text-white/30 mr-4 select-none">4</span><span className="text-[#3fd0b6]">WHERE</span> o.status = <span className="text-[#86efac]">'paid'</span></div>
                        <div><span className="text-white/30 mr-4 select-none">5</span><span className="text-[#3fd0b6]">GROUP BY</span> c.id, c.name</div>
                        <div><span className="text-white/30 mr-4 select-none">6</span><span className="text-[#3fd0b6]">ORDER BY</span> total_spend <span className="text-[#3fd0b6]">DESC</span> <span className="text-[#3fd0b6]">LIMIT</span> <span className="text-[#f07f6a]">5</span>;</div>
                      </div>
                    </div>

                    {/* Right terminal / judge output pane */}
                    <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/[0.09] bg-[#0b0b0d]">
                      <div className="flex h-10 items-center justify-between border-b border-white/[0.08] px-4 text-[12px] text-white/60">
                        <span className="inline-flex items-center gap-2 font-mono">
                          <Terminal size={13} className="text-[#3fd0b6]" />
                          Judge
                        </span>
                        <span className="font-mono text-white/45">hintGraph.ts</span>
                      </div>
                      <div className="space-y-2.5 p-5 font-mono text-[13px] leading-[1.65]">
                        <div className="text-white/60">$ run top_customers.sql</div>
                        <div className="text-[#3fd0b6]">✓ AST validated (single statement)</div>
                        <div className="text-[#3fd0b6]">✓ Reference output matched (5 rows)</div>
                        <div className="text-white/75">✓ leak_guard passed · +20 XP</div>
                        <div className="pt-2 text-white/45">
                          <span className="text-white/70">Next:</span> Try scrubbing every clause with Query X-ray.
                        </div>
                      </div>
                      <div className="border-t border-white/[0.08] px-5 py-3 flex items-center justify-between text-[12px]">
                        <span className="inline-flex items-center gap-2 text-white/65">
                          <Needle state="correct" size={18} />
                          Needle locked north
                        </span>
                        <Link to="/xray" className="font-mono text-[#3fd0b6] hover:underline">
                          Open X-ray →
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </section>

        {/* 2. React Bits 2×3 Asymmetric Bento Grid */}
        <section className="mx-auto max-w-[1160px] px-5 py-16">
          {/* Row 1: 3 equal visual cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Card 1: 39 challenges fan stack */}
            <Link
              to="/dashboard"
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.09] bg-[#111113] p-6 transition-[border-color] duration-200 hover:border-white/25"
            >
              <div className="relative mb-8 flex h-44 items-center justify-center">
                <div className="absolute h-36 w-28 -translate-x-12 -rotate-12 rounded-xl border border-white/10 bg-[#1a1a1f] p-3 opacity-60 transition-transform duration-300 group-hover:-translate-x-16 group-hover:-rotate-[16deg]">
                  <span className="font-mono text-[11px] text-white/50">JOIN</span>
                </div>
                <div className="absolute h-36 w-28 translate-x-12 rotate-12 rounded-xl border border-white/10 bg-[#1a1a1f] p-3 opacity-60 transition-transform duration-300 group-hover:translate-x-16 group-hover:rotate-[16deg]">
                  <span className="font-mono text-[11px] text-white/50">RANK</span>
                </div>
                <div className="relative z-10 flex h-40 w-32 flex-col justify-between rounded-xl border border-white/20 bg-gradient-to-b from-[#1d1d22] to-[#111114] p-3.5 shadow-xl">
                  <Needle state="correct" size={26} />
                  <div className="font-mono text-[11px] text-white/80">
                    <div>SELECT *</div>
                    <div className="text-[#3fd0b6]">GROUP BY</div>
                  </div>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-white">39 challenges</h2>
                  <ArrowRight size={15} className="text-white/45 transition-transform group-hover:translate-x-1 group-hover:text-white" />
                </div>
                <p className="mt-1.5 text-[14px] leading-relaxed text-white/55">
                  Explore joins, subqueries, window functions, set operations, and DML rollback tasks.
                </p>
              </div>
            </Link>

            {/* Card 2: Query X-ray dock */}
            <Link
              to="/xray"
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.09] bg-[#111113] p-6 transition-[border-color] duration-200 hover:border-white/25"
            >
              <div className="relative mb-8 flex h-44 items-center justify-center overflow-hidden rounded-xl border border-white/[0.06] bg-gradient-to-br from-[#19191d] via-[#0d0d10] to-[#134e4a]/40">
                <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-[#0e0e11]/90 p-2 shadow-2xl">
                  {[Database, Layers, GitBranch, Terminal].map((Icon, i) => (
                    <span
                      key={i}
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${
                        i === 1
                          ? 'border-[#3fd0b6]/50 bg-[#3fd0b6]/15 text-[#3fd0b6]'
                          : 'border-white/10 bg-white/[0.04] text-white/70'
                      }`}
                    >
                      <Icon size={17} />
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-white">Query X-ray</h2>
                  <ArrowRight size={15} className="text-white/45 transition-transform group-hover:translate-x-1 group-hover:text-white" />
                </div>
                <p className="mt-1.5 text-[14px] leading-relaxed text-white/55">
                  Step through FROM, JOIN, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, and LIMIT.
                </p>
              </div>
            </Link>

            {/* Card 3: Organized by concept */}
            <Link
              to="/dashboard"
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.09] bg-[#111113] p-6 transition-[border-color] duration-200 hover:border-white/25"
            >
              <div className="mb-8 flex h-44 flex-col justify-center gap-2">
                {CATEGORIES.map((cat) => (
                  <div
                    key={cat.label}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2 text-[13px] ${
                      cat.active
                        ? 'border-white/25 bg-white/[0.08] font-medium text-white shadow-lg'
                        : 'border-white/[0.05] bg-white/[0.02] text-white/40'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span className="font-mono text-[11px]">{cat.count}</span>
                  </div>
                ))}
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-white">Organized by concept</h2>
                  <ArrowRight size={15} className="text-white/45 transition-transform group-hover:translate-x-1 group-hover:text-white" />
                </div>
                <p className="mt-1.5 text-[14px] leading-relaxed text-white/55">
                  Filter by difficulty, search by SQL topic, and track mastery across every concept.
                </p>
              </div>
            </Link>
          </div>

          {/* Row 2: 1fr · 1.55fr · 1fr (mirrors React Bits Pick stack · Coding Agent · 55.4K) */}
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1.55fr_1fr]">
            {/* Safe sandbox switcher */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#111113] p-6">
              <div className="mb-8 flex h-40 flex-col items-center justify-center gap-3">
                <div className="flex rounded-xl border border-white/10 bg-[#0b0b0d] p-1">
                  <button
                    type="button"
                    onClick={() => setSandboxMode('valid')}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors ${
                      sandboxMode === 'valid' ? 'bg-[#3fd0b6]/15 text-[#3fd0b6]' : 'text-white/50 hover:text-white'
                    }`}
                  >
                    ROLLBACK
                  </button>
                  <button
                    type="button"
                    onClick={() => setSandboxMode('blocked')}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors ${
                      sandboxMode === 'blocked' ? 'bg-[#f07f6a]/15 text-[#f07f6a]' : 'text-white/50 hover:text-white'
                    }`}
                  >
                    DROP TABLE
                  </button>
                </div>
                <div
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 font-mono text-[12px] ${
                    sandboxMode === 'valid'
                      ? 'border-[#3fd0b6]/30 bg-[#3fd0b6]/10 text-[#3fd0b6]'
                      : 'border-[#f07f6a]/30 bg-[#f07f6a]/10 text-[#f07f6a]'
                  }`}
                >
                  {sandboxMode === 'valid' ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}
                  <span>{sandboxMode === 'valid' ? 'Safe ephemeral transaction' : 'Blocked by AST sanitizer'}</span>
                </div>
              </div>
              <div>
                <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-white">Safe sandbox</h2>
                <p className="mt-1.5 text-[14px] leading-relaxed text-white/55">
                  Single-statement AST checks, timeouts, and rollback isolation on every write task.
                </p>
              </div>
            </div>

            {/* LangGraph Hint Tutor — React Bits curved connector diagram */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#111113] p-6">
              <div className="relative mb-8 flex h-40 items-center justify-center gap-6 px-2 sm:gap-10">
                {/* Left hub */}
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-[#18181c] shadow-lg">
                  <Needle state="correct" size={32} />
                </div>

                {/* Curved SVG connectors */}
                <svg className="h-28 w-16 shrink-0 sm:w-24" viewBox="0 0 100 112" fill="none" aria-hidden="true">
                  <path d="M0 56 C40 56, 50 18, 100 18" stroke={activeHintNode === 'judge' ? '#3fd0b6' : 'rgba(255,255,255,0.14)'} strokeWidth="1.8" />
                  <path d="M0 56 L100 56" stroke={activeHintNode === 'classify_error' ? '#e9b25f' : 'rgba(255,255,255,0.14)'} strokeWidth="1.8" />
                  <path d="M0 56 C40 56, 50 94, 100 94" stroke={activeHintNode === 'leak_guard' ? '#3fd0b6' : 'rgba(255,255,255,0.14)'} strokeWidth="1.8" />
                </svg>

                {/* Right real hintGraph.ts nodes */}
                <div className="flex flex-col gap-2.5">
                  {[
                    { id: 'judge' as const, label: 'judge', color: 'text-[#3fd0b6]' },
                    { id: 'classify_error' as const, label: 'classify_error', color: 'text-[#e9b25f]' },
                    { id: 'leak_guard' as const, label: 'leak_guard', color: 'text-[#3fd0b6]' },
                  ].map((node) => (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setActiveHintNode(node.id)}
                      className={`cursor-pointer rounded-xl border px-3.5 py-2 text-left font-mono text-[12px] transition-colors ${
                        activeHintNode === node.id
                          ? 'border-white/25 bg-[#1b1b20] text-white'
                          : 'border-white/[0.08] bg-[#141418] text-white/55 hover:text-white'
                      }`}
                    >
                      <span className={`mr-2 inline-block h-1.5 w-1.5 rounded-full bg-current ${node.color}`} />
                      {node.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-white">Agentic hint tutor</h2>
                <p className="mt-1.5 text-[14px] leading-relaxed text-white/55">
                  Powered by LangGraph (`hintGraph.ts`): classifies mistakes and blocks solution leaks across 3 hint levels.
                </p>
              </div>
            </div>

            {/* Giant real stat card (mirrors React Bits 55.4K card) */}
            <a
              href="https://github.com/aradhyaxd-git/sql-compass"
              target="_blank"
              rel="noreferrer"
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.09] bg-[#111113] p-6 transition-[border-color] duration-200 hover:border-white/25"
            >
              <div className="mb-8 flex h-40 flex-col items-center justify-center text-center">
                <span className="text-[12px] font-medium text-white/50">Seeded challenges</span>
                <span className="mt-1 text-[60px] leading-none font-semibold tracking-[-0.04em] text-white tabular-nums">
                  39
                </span>
                <span className="mt-2 font-mono text-[12px] text-[#3fd0b6]">PostgreSQL · MIT</span>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-white">Open source</h2>
                  <ArrowUpRight size={15} className="text-white/45 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                </div>
                <p className="mt-1.5 text-[14px] leading-relaxed text-white/55">
                  Read the AST sanitizer, judge engine, and LangGraph tutor directly on GitHub.
                </p>
              </div>
            </a>
          </div>
        </section>

        {/* 3. Dramatic bottom atmospheric CTA card (React Bits style) */}
        <section className="mx-auto max-w-[1160px] px-5 pt-6 pb-20">
          <div className="relative overflow-hidden rounded-3xl border border-white/[0.1] bg-[#0e0e11] px-6 py-20 text-center">
            <div className="pointer-events-none absolute inset-0 opacity-60" aria-hidden="true">
              <GradientASCII
                lightMode={false}
                colors={['#09090b', '#18181b', '#134e4a', '#5eead4']}
                shape="rise"
                characters=" .:+xX"
                cellSize={20}
                density={0.5}
                glyphOpacity={0.28}
                gradientOpacity={0.4}
                glow={0.1}
                grain={0.04}
                speed={0.22}
                mouseInteraction={false}
                clickEffect="none"
                intro={false}
              />
            </div>
            <div className="relative z-10">
              <h2 className="mx-auto max-w-[16ch] text-[clamp(2rem,4vw,3.1rem)] leading-[1.08] font-semibold tracking-[-0.035em] text-white">
                Start solving real SQL today.
              </h2>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link
                  to={isSignedIn ? '/dashboard' : '/auth/register'}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-[14px] font-semibold text-[#09090b] transition-colors hover:bg-white/90"
                >
                  <span>Start practising</span>
                  <ArrowRight size={15} />
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex h-11 items-center rounded-lg border border-white/15 bg-white/[0.06] px-5 text-[14px] font-medium text-white backdrop-blur-sm hover:bg-white/[0.12]"
                >
                  Browse 39 challenges
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 4. Minimal footer with giant halftone-textured wordmark */}
      <footer className="relative overflow-hidden border-t border-white/[0.08] bg-[#09090b] pt-14">
        <div className="mx-auto grid max-w-[1160px] grid-cols-1 gap-10 px-5 pb-12 sm:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <div className="inline-flex items-center gap-2 text-[17px] font-semibold tracking-[-0.02em] text-white">
              <Needle state="idle" size={22} />
              <span>SQL Compass</span>
            </div>
            <p className="mt-3 max-w-[34ch] text-[14px] leading-relaxed text-white/50">
              Interactive SQL learning instrument with AST sandboxing, deterministic judging, and LangGraph hints.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 text-[13px] text-white/60">
            <span className="font-medium text-white">Product</span>
            <Link to="/dashboard" className="hover:text-white">Challenges</Link>
            <Link to="/xray" className="hover:text-white">Query X-ray</Link>
            <Link to="/profile" className="hover:text-white">Progress</Link>
            <Link to="/playground" className="hover:text-white">Design System</Link>
          </div>

          <div className="flex flex-col gap-2.5 text-[13px] text-white/60">
            <span className="font-medium text-white">Resources</span>
            <a href="https://github.com/aradhyaxd-git/sql-compass" target="_blank" rel="noreferrer" className="hover:text-white">GitHub</a>
            <Link to="/privacy" className="hover:text-white">Privacy</Link>
            <Link to="/terms" className="hover:text-white">Terms</Link>
          </div>
        </div>

        {/* Subtle dot-matrix footer wordmark (React Bits signature bottom band) */}
        <div
          className="pointer-events-none select-none overflow-hidden px-4 text-center font-mono text-[clamp(3.2rem,14vw,11rem)] leading-[0.82] font-bold tracking-[-0.04em] text-white/[0.06]"
          aria-hidden="true"
        >
          SQL COMPASS
        </div>
      </footer>
    </div>
  )
}
