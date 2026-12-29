import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import LaserFlow from '@/components/ui/LaserFlow'
import Needle from '@/components/mascot/Needle'

const EASE_OUT = [0.23, 1, 0.32, 1] as const

interface LandingClosingProps {
  isDark: boolean
  isSignedIn: boolean
}

export default function LandingClosing({ isDark, isSignedIn }: LandingClosingProps) {
  const [ctaHover, setCtaHover] = useState(false)
  const footerRef = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  return (
    <div className="relative overflow-hidden border-t border-border bg-canvas">
      {/* Ambient LaserFlow framed off-center so it never washes out centered text */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <LaserFlow
          surfaceRef={footerRef}
          beamPosition={0.82}
          color={isDark ? '#E07A5F' : '#C2613F'}
          theme={isDark ? 'dark' : 'light'}
          intensity={isDark ? 0.88 : 0.62}
          beamWidth={1.0}
          flare={1.2}
          spread={1.85}
          spill={0.45}
          fog={0.14}
          dust={0.85}
          streaks={1.0}
          dots={0.55}
          pulse={0.95}
          speed={1.0}
          mouseInteraction={true}
          intro={false}
        />
      </div>

      <section className="relative z-10 px-5 py-24 sm:py-32">
        <div className="mx-auto flex max-w-[1160px] flex-col items-center text-center">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.42, ease: EASE_OUT }}
            className="flex flex-col items-center"
          >
            <h2 className="hero-shine-text max-w-[18ch] font-serif text-[clamp(2.25rem,4.4vw,3.5rem)] leading-[1.06] font-normal tracking-[-0.022em]">
              Write better SQL by seeing it run.
            </h2>

            <p className="mt-4 max-w-[48ch] text-[16px] leading-[1.6] text-text-secondary sm:text-[17px]">
              Open the browser workspace and practice on real PostgreSQL 16 challenges—no local setup required.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to={isSignedIn ? '/dashboard' : '/auth/register'}
                onMouseEnter={() => setCtaHover(true)}
                onMouseLeave={() => setCtaHover(false)}
                className="btn-sheen group inline-flex h-11 items-center gap-2 rounded-[10px] bg-cta px-6 text-sm font-semibold text-cta-fg transition-[background-color,transform] duration-150 hover:bg-cta-hover active:scale-[0.97]"
              >
                <span>Start practising</span>
                <ArrowRight
                  size={15}
                  className="transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </Link>
              <Link
                to="/dashboard"
                className="btn-sheen inline-flex h-11 items-center rounded-[10px] border border-border-strong bg-canvas/90 px-6 text-sm font-medium text-text-primary backdrop-blur-sm transition-[background-color,border-color,transform] duration-150 hover:border-brand/50 hover:bg-subtle active:scale-[0.97]"
              >
                Browse 39 problems
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <footer ref={footerRef} className="relative z-10 border-t border-border bg-card/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-6 px-5 py-9">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-[14px] font-semibold tracking-[-0.015em] text-text-primary transition-opacity hover:opacity-85"
          >
            <Needle state={ctaHover ? 'correct' : 'idle'} size={20} />
            <span>SQL Compass</span>
          </Link>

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
            <a href="#mcp" className="transition-colors hover:text-text-primary">
              MCP
            </a>
            <Link to="/privacy" className="transition-colors hover:text-text-primary">
              Privacy
            </Link>
            <Link to="/terms" className="transition-colors hover:text-text-primary">
              Terms
            </Link>
          </nav>

          <span className="font-mono text-xs text-text-muted">PostgreSQL 16</span>
        </div>
      </footer>
    </div>
  )
}
