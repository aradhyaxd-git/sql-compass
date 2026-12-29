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
          <div className="mb-6 inline-flex items-center gap-2.5">
            <Needle state={ctaHover ? 'correct' : 'idle'} size={24} />
            <span className="font-mono text-xs tracking-[0.04em] text-text-muted">
              PostgreSQL 16 sandbox
            </span>
          </div>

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
            Write real queries and understand every row. Pick one of 39 challenges — no local setup required.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={isSignedIn ? '/dashboard' : '/auth/register'}
              onMouseEnter={() => setCtaHover(true)}
              onMouseLeave={() => setCtaHover(false)}
              className="group inline-flex h-12 items-center gap-2 rounded-lg bg-cta px-6 text-sm font-semibold text-cta-fg transition-all duration-150 hover:bg-cta-hover active:scale-[0.97]"
            >
              <span>Start practising</span>
              <ArrowRight
                size={15}
                className="transition-transform duration-150 group-hover:translate-x-0.5"
              />
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex h-12 items-center rounded-lg border border-border-strong bg-canvas px-6 text-sm font-medium text-text-primary transition-colors duration-150 hover:bg-subtle active:scale-[0.97]"
            >
              Browse challenges
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto max-w-[1160px] px-5 py-16">
          <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Link
                to="/"
                className="inline-flex items-center gap-2.5 text-[15px] font-semibold text-text-primary"
              >
                <Needle state="idle" size={22} />
                <span>SQL Compass</span>
              </Link>
              <p className="mt-3 max-w-[36ch] text-sm leading-relaxed text-text-secondary">
                Interactive PostgreSQL 16 practice with clause X-rays, EXPLAIN plans, leak-guarded hints, and MCP support.
              </p>
            </div>

            <div className="lg:col-span-2">
              <div className="mb-3 text-xs font-semibold text-text-primary">Product</div>
              <ul className="space-y-2.5 text-sm text-text-secondary">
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

            <div className="lg:col-span-3">
              <div className="mb-3 text-xs font-semibold text-text-primary">Capabilities</div>
              <ul className="space-y-2.5 text-sm text-text-secondary">
                <li>
                  <a href="#mcp" className="transition-colors hover:text-text-primary">
                    MCP server (5 tools)
                  </a>
                </li>
                <li>
                  <a href="#problems" className="transition-colors hover:text-text-primary">
                    Problem bank
                  </a>
                </li>
                <li>
                  <a href="#faq" className="transition-colors hover:text-text-primary">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <div className="mb-3 text-xs font-semibold text-text-primary">Legal</div>
              <ul className="space-y-2.5 text-sm text-text-secondary">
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
              </ul>
            </div>
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 text-xs text-text-muted">
            <span className="font-mono">PostgreSQL 16 sandbox</span>
            <span className="font-mono">MCP ready</span>
          </div>
        </div>
      </footer>
    </>
  )
}
