import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Antigravity from '@/components/ui/Antigravity'
import Needle from '@/components/mascot/Needle'

interface LandingClosingProps {
  isDark: boolean
  isSignedIn: boolean
}

export default function LandingClosing({ isDark, isSignedIn }: LandingClosingProps) {
  return (
    <>
      <section className="bg-card/40 px-5 py-20">
        <div className="relative mx-auto max-w-[1160px] overflow-hidden rounded-2xl border border-border bg-card px-6 py-24 text-center">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <Antigravity
              lightMode={!isDark}
              colors={
                isDark
                  ? ['#E07A5F', '#FFFFFF', '#525252']
                  : ['#C2613F', '#141413', '#9A968E']
              }
              colorMode="flow"
              count={700}
              magnetRadius={15}
              ringRadius={14}
              particleSize={0.9}
              ambient={0.1}
              opacity={isDark ? 0.45 : 0.3}
              autoAnimate={true}
              interactive={true}
              clickRipple={true}
              intro={false}
            />
          </div>
          <div className="relative z-10">
            <h2 className="font-serif text-[clamp(2rem,3.6vw,3rem)] leading-[1.08] font-normal tracking-[-0.02em] text-text-primary">
              Ready to write real SQL?
            </h2>
            <p className="mx-auto mt-3 max-w-[44ch] text-[16px] text-text-secondary">
              No local database setup required. Open a challenge and run your first query.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to={isSignedIn ? '/dashboard' : '/auth/register'}
                className="group inline-flex h-11 items-center gap-2 rounded-lg bg-cta px-6 text-sm font-semibold text-cta-fg transition-colors hover:bg-cta-hover active:scale-[0.97]"
              >
                <span>Start practising</span>
                <ArrowRight
                  size={15}
                  className="transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex h-11 items-center rounded-lg border border-border-strong bg-canvas/80 px-5 text-sm font-medium text-text-primary backdrop-blur-sm transition-colors hover:bg-subtle active:scale-[0.97]"
              >
                Browse 39 challenges
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-canvas">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-5 py-8 text-[13px] text-text-secondary">
          <div className="inline-flex items-center gap-2 font-medium text-text-primary">
            <Needle state="idle" size={18} />
            <span>SQL Compass</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/dashboard" className="transition-colors hover:text-text-primary">
              Challenges
            </Link>
            <Link to="/xray" className="transition-colors hover:text-text-primary">
              Query X-ray
            </Link>
            <Link to="/profile" className="transition-colors hover:text-text-primary">
              Progress
            </Link>
            <Link to="/privacy" className="transition-colors hover:text-text-primary">
              Privacy
            </Link>
            <Link to="/terms" className="transition-colors hover:text-text-primary">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </>
  )
}
