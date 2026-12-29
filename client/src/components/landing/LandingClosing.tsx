import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import LaserFlow from '@/components/ui/LaserFlow'
import Needle from '@/components/mascot/Needle'

const EASE_OUT = [0.22, 1, 0.36, 1] as const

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
      {/* Subtle, restrained LaserFlow framed far right so text stays crystal clear */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <LaserFlow
          surfaceRef={footerRef}
          beamPosition={0.85}
          color={isDark ? '#E07A5F' : '#C2613F'}
          theme={isDark ? 'dark' : 'light'}
          intensity={isDark ? 0.65 : 0.45}
          beamWidth={0.9}
          flare={1.1}
          spread={1.65}
          spill={0.35}
          fog={0.05}
          dust={0.35}
          streaks={0.75}
          dots={0.25}
          pulse={0.75}
          speed={0.85}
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
            transition={{ duration: 0.48, ease: EASE_OUT }}
            className="flex flex-col items-center"
          >
            <h2 className="max-w-[18ch] font-serif text-[clamp(2.25rem,4.4vw,3.5rem)] leading-[1.06] font-normal tracking-[-0.022em] text-text-primary">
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
                className="btn-sheen inline-flex h-11 items-center rounded-[10px] border border-border-strong bg-canvas/95 px-6 text-sm font-medium text-text-primary transition-[background-color,border-color,transform] duration-150 hover:border-brand/50 hover:bg-subtle active:scale-[0.97]"
              >
                Browse 39 problems
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <footer ref={footerRef} className="relative z-10 border-t border-border bg-card">
        <div className="mx-auto max-w-[1160px] px-5 py-14">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            {/* Brand column */}
            <div className="flex flex-col items-start gap-3 md:col-span-5">
              <Link
                to="/"
                className="inline-flex items-center gap-2.5 text-[15px] font-semibold tracking-[-0.015em] text-text-primary transition-opacity hover:opacity-85"
              >
                <Needle state={ctaHover ? 'correct' : 'idle'} size={22} />
                <span>SQL Compass</span>
              </Link>
              <p className="max-w-[34ch] text-[13.5px] leading-[1.6] text-text-secondary">
                An interactive PostgreSQL 16 practice workspace with live clause X-ray, EXPLAIN metrics, and leak-free hints.
              </p>
              <span className="mt-1 inline-flex items-center rounded-md border border-border bg-elevated px-2.5 py-1 font-mono text-[11px] text-text-secondary">
                PostgreSQL 16 sandbox
              </span>
            </div>

            {/* Navigation columns */}
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7 md:justify-items-end">
              <div>
                <h3 className="text-[12.5px] font-semibold text-text-primary">Product</h3>
                <ul className="mt-3.5 space-y-2.5 text-[13px] text-text-secondary">
                  <li>
                    <Link to="/dashboard" className="transition-colors hover:text-text-primary">
                      Challenges
                    </Link>
                  </li>
                  <li>
                    <Link to="/xray" className="transition-colors hover:text-text-primary">
                      Query X-ray
                    </Link>
                  </li>
                  <li>
                    <Link to="/profile" className="transition-colors hover:text-text-primary">
                      Progress
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-[12.5px] font-semibold text-text-primary">Integrate</h3>
                <ul className="mt-3.5 space-y-2.5 text-[13px] text-text-secondary">
                  <li>
                    <a href="#mcp" className="transition-colors hover:text-text-primary">
                      MCP Server
                    </a>
                  </li>
                  <li>
                    <a href="#story-bento" className="transition-colors hover:text-text-primary">
                      Hint Pipeline
                    </a>
                  </li>
                  <li>
                    <a href="#story-sandbox" className="transition-colors hover:text-text-primary">
                      Safe Sandbox
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-[12.5px] font-semibold text-text-primary">Legal</h3>
                <ul className="mt-3.5 space-y-2.5 text-[13px] text-text-secondary">
                  <li>
                    <Link to="/privacy" className="transition-colors hover:text-text-primary">
                      Privacy
                    </Link>
                  </li>
                  <li>
                    <Link to="/terms" className="transition-colors hover:text-text-primary">
                      Terms
                    </Link>
                  </li>
                  <li>
                    <a href="#faq" className="transition-colors hover:text-text-primary">
                      FAQ
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 text-[12px] text-text-muted">
            <span>© {new Date().getFullYear()} SQL Compass</span>
            <span className="font-mono">Built with React 19 · TypeScript · PostgreSQL 16</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
