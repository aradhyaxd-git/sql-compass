import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Sun, Moon } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import Needle from '@/components/mascot/Needle'

const EASE_OUT = [0.22, 1, 0.36, 1] as const

interface LandingClosingProps {
  isDark: boolean
  isSignedIn: boolean
}

export default function LandingClosing({ isDark, isSignedIn }: LandingClosingProps) {
  const { toggleTheme } = useTheme()
  const [ctaHover, setCtaHover] = useState(false)
  const reduced = useReducedMotion()

  return (
    <div className="border-t border-border bg-canvas">
      {/* Grounded closing call-to-action */}
      <section className="relative overflow-hidden px-5 py-20 sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-[260px] max-w-[820px] rounded-full blur-[110px]"
          style={{
            background: isDark
              ? 'radial-gradient(circle, var(--brand-light) 0%, transparent 72%)'
              : 'radial-gradient(circle, var(--brand-muted) 0%, transparent 74%)',
          }}
        />

        <motion.div
          initial={reduced ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.44, ease: EASE_OUT }}
          className="relative z-10 mx-auto flex max-w-[1160px] flex-col items-start justify-between gap-8 rounded-2xl border border-border bg-card px-7 py-10 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] sm:px-10 sm:py-12 md:flex-row md:items-center"
        >
          <div className="max-w-[46ch]">
            <h2 className="font-serif text-[clamp(2rem,3.4vw,2.75rem)] leading-[1.08] font-normal tracking-[-0.02em] text-text-primary">
              Write better SQL by seeing it run.
            </h2>
            <p className="mt-2.5 text-[15.5px] leading-[1.6] text-text-secondary">
              Open the browser workspace and practice on real PostgreSQL 16 challenges—no local setup required.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <Link
              to={isSignedIn ? '/dashboard' : '/auth/register'}
              onMouseEnter={() => setCtaHover(true)}
              onMouseLeave={() => setCtaHover(false)}
              className="btn-sheen group inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-[10px] bg-cta px-6 text-sm font-semibold text-cta-fg transition-[background-color,transform] duration-150 hover:bg-cta-hover active:scale-[0.97]"
            >
              <span>Start practising</span>
              <ArrowRight
                size={15}
                className="transition-transform duration-150 group-hover:translate-x-0.5"
              />
            </Link>
            <Link
              to="/dashboard"
              className="btn-sheen inline-flex h-11 items-center whitespace-nowrap rounded-[10px] border border-border-strong bg-elevated px-5 text-sm font-medium text-text-primary transition-[background-color,border-color,transform] duration-150 hover:border-brand-border hover:bg-subtle active:scale-[0.97]"
            >
              Browse problems
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Compact editorial-instrument footer */}
      <footer className="border-t border-border bg-canvas">
        <div className="mx-auto max-w-[1160px] px-5 py-10">
          <div className="flex flex-col justify-between gap-6 border-b border-border pb-8 md:flex-row md:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-[14.5px] font-semibold tracking-[-0.015em] text-text-primary transition-opacity hover:opacity-85"
              >
                <Needle state={ctaHover ? 'correct' : 'idle'} size={20} />
                <span>SQL Compass</span>
              </Link>
              <span className="hidden h-3.5 w-px bg-border-strong sm:inline-block" aria-hidden="true" />
              <span className="text-[13px] text-text-muted">
                Clause X-ray · EXPLAIN plans · Safe hints
              </span>
            </div>

            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] font-medium text-text-secondary"
            >
              <Link to="/dashboard" className="transition-colors hover:text-text-primary">
                Challenges
              </Link>
              <Link to="/xray" className="transition-colors hover:text-text-primary">
                Query X-ray
              </Link>
              <Link to="/profile" className="transition-colors hover:text-text-primary">
                Progress
              </Link>
              <a href="#mcp" className="inline-flex items-center gap-0.5 transition-colors hover:text-text-primary">
                <span>MCP</span>
                <ArrowUpRight size={12} className="text-text-muted" />
              </a>
              <a href="#faq" className="transition-colors hover:text-text-primary">
                FAQ
              </a>
            </nav>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-6 text-[12px] text-text-muted">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span>© {new Date().getFullYear()} SQL Compass</span>
              <Link to="/privacy" className="transition-colors hover:text-text-primary">
                Privacy
              </Link>
              <Link to="/terms" className="transition-colors hover:text-text-primary">
                Terms
              </Link>
            </div>

            <div className="flex items-center gap-4">
              <span className="font-mono text-[11.5px]">PostgreSQL 16</span>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-[11.5px] font-medium text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary"
              >
                {isDark ? <Sun size={12} /> : <Moon size={12} />}
                <span>{isDark ? 'Light' : 'Dark'}</span>
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
