import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Antigravity from '@/components/ui/Antigravity'
import Needle from '@/components/mascot/Needle'

interface LandingClosingProps {
  isDark: boolean
  isSignedIn: boolean
}

export default function LandingClosing({ isDark, isSignedIn }: LandingClosingProps) {
  const [ctaHover, setCtaHover] = useState(false)

  return (
    <>
      <section className="bg-canvas px-5 py-24 sm:py-28">
        <div className="relative mx-auto max-w-[1160px] overflow-hidden rounded-3xl border border-border-strong bg-card px-8 py-20 sm:px-14 sm:py-24">
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
            style={{
              maskImage: 'radial-gradient(ellipse 85% 90% at 82% 50%, black 15%, transparent 80%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 85% 90% at 82% 50%, black 15%, transparent 80%)',
            }}
          >
            <Antigravity
              lightMode={!isDark}
              colors={
                isDark
                  ? ['#E07A5F', '#FFFFFF', '#525252']
                  : ['#C2613F', '#141413', '#9A968E']
              }
              colorMode="flow"
              count={680}
              magnetRadius={15}
              ringRadius={14}
              particleSize={0.9}
              ambient={0.1}
              opacity={isDark ? 0.5 : 0.32}
              autoAnimate={true}
              interactive={true}
              clickRipple={true}
              intro={false}
            />
          </div>

          <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-xl">
              <div className="mb-5 inline-flex items-center gap-2.5">
                <Needle state={ctaHover ? 'correct' : 'idle'} size={28} />
                <span className="font-mono text-xs text-text-muted">SQL Compass</span>
              </div>
              <h2 className="font-serif text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.06] font-normal tracking-[-0.025em] text-text-primary">
                Write real queries. Understand every row.
              </h2>
              <p className="mt-4 max-w-[46ch] text-[16px] leading-[1.6] text-text-secondary">
                No local database setup required. Pick one of 39 challenges and start immediately.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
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
                className="inline-flex h-12 items-center rounded-lg border border-border-strong bg-canvas/85 px-6 text-sm font-medium text-text-primary backdrop-blur-sm transition-colors duration-150 hover:bg-subtle active:scale-[0.97]"
              >
                Browse challenges
              </Link>
            </div>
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
                    39 seeded problems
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
            <span>SQL Compass</span>
            <span className="font-mono">PostgreSQL 16 sandbox</span>
          </div>
        </div>
      </footer>
    </>
  )
}
