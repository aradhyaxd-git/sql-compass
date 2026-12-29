import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import Antigravity from '@/components/ui/Antigravity'
import Needle from '@/components/mascot/Needle'

const EASE_OUT = [0.23, 1, 0.32, 1] as const

interface LandingClosingProps {
  isDark: boolean
  isSignedIn: boolean
}

export default function LandingClosing({ isDark, isSignedIn }: LandingClosingProps) {
  const [ctaHover, setCtaHover] = useState(false)
  const reduced = useReducedMotion()

  return (
    <>
      <section className="relative overflow-hidden border-t border-border bg-canvas px-5 py-24 sm:py-32">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            maskImage: 'radial-gradient(ellipse 80% 70% at 50% 60%, black 15%, transparent 80%)',
            WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 50% 60%, black 15%, transparent 80%)',
          }}
        >
          <Antigravity
            lightMode={!isDark}
            colors={
              isDark
                ? ['#E07A5F', '#FFFFFF', '#404040']
                : ['#C2613F', '#141413', '#A8A29E']
            }
            colorMode="flow"
            count={460}
            magnetRadius={16}
            ringRadius={14}
            particleSize={0.85}
            ambient={0.12}
            opacity={isDark ? 0.36 : 0.22}
            autoAnimate={true}
            interactive={true}
            clickRipple={true}
            intro={false}
          />
        </div>

        <div className="relative z-10 mx-auto flex max-w-[1160px] flex-col items-center text-center">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.42, ease: EASE_OUT }}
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
                className="group inline-flex h-11 items-center gap-2 rounded-[10px] bg-cta px-6 text-sm font-semibold text-cta-fg transition-[background-color,transform] duration-150 hover:bg-cta-hover active:scale-[0.97]"
              >
                <span>Start practising</span>
                <ArrowRight
                  size={15}
                  className="transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex h-11 items-center rounded-[10px] border border-border-strong bg-canvas/90 px-6 text-sm font-medium text-text-primary backdrop-blur-sm transition-[background-color,border-color,transform] duration-150 hover:border-brand/50 hover:bg-subtle active:scale-[0.97]"
              >
                Browse 39 problems
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="border-t border-border bg-card">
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
    </>
  )
}
