import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import TechText from '@/components/ui/TechText'
import Needle from '@/components/mascot/Needle'

interface LandingClosingProps {
  isDark: boolean
  isSignedIn: boolean
}

export default function LandingClosing({ isDark, isSignedIn }: LandingClosingProps) {
  const [ctaHover, setCtaHover] = useState(false)

  return (
    <>
      <section className="overflow-hidden border-t border-border bg-canvas px-5 py-24 sm:py-32">
        <div className="mx-auto flex max-w-[1160px] flex-col items-center text-center">
          <div className="w-full max-w-[1120px]">
            <TechText
              text="SQL COMPASS"
              fontFamily="'Geist', -apple-system, BlinkMacSystemFont, sans-serif"
              fontWeight={600}
              fontSize="clamp(2.6rem, 9.6vw, 7.6rem)"
              letterSpacing={-0.035}
              color={isDark ? '#ECECEC' : '#141413'}
              accentColor={isDark ? '#E07A5F' : '#C2613F'}
              align="center"
              reveal={0.26}
              dashLength={5}
              dashGap={4}
              specks={16}
              selection={true}
              labels={true}
              draggable={true}
              bounce={0.44}
              sweep={true}
              speed={1}
              clickKick={true}
              intro="metrics"
              introDuration={1050}
              guides={false}
            />
          </div>

          <p className="mt-4 max-w-[50ch] text-[16px] leading-[1.6] text-text-secondary sm:text-[17px]">
            Drag or click any letter above, or jump into the workspace and run real PostgreSQL.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={isSignedIn ? '/dashboard' : '/auth/register'}
              onMouseEnter={() => setCtaHover(true)}
              onMouseLeave={() => setCtaHover(false)}
              className="group inline-flex h-11 items-center gap-2 rounded-lg bg-cta px-6 text-sm font-semibold text-cta-fg transition-colors duration-150 hover:bg-cta-hover active:scale-[0.97]"
            >
              <span>Start practising</span>
              <ArrowRight
                size={15}
                className="transition-transform duration-150 group-hover:translate-x-0.5"
              />
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex h-11 items-center rounded-lg border border-border-strong bg-canvas px-6 text-sm font-medium text-text-primary transition-colors duration-150 hover:border-brand/50 hover:bg-subtle active:scale-[0.97]"
            >
              Browse problems
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-6 px-5 py-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-[14px] font-semibold text-text-primary transition-opacity hover:opacity-85"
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
