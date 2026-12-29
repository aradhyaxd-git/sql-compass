import { useRef, type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, Layers, Cpu, ListChecks, type LucideIcon } from 'lucide-react'
import LaserFlow from '@/components/ui/LaserFlow'
import StarBorder from '@/components/ui/StarBorder'
import QueryXRay from '@/components/xray/QueryXRay'

const EASE_OUT = [0.23, 1, 0.32, 1] as const

const STORY_STEPS = [
  {
    num: '01',
    title: 'Watch clauses execute',
    desc: 'Step through FROM to LIMIT live.',
    href: '#story-xray',
    icon: Layers,
  },
  {
    num: '02',
    title: 'Inspect plans & hints',
    desc: 'Verdicts, cost metrics, safe nudges.',
    href: '#story-bento',
    icon: Cpu,
  },
  {
    num: '03',
    title: 'Practice real problems',
    desc: 'Filter 39 PostgreSQL 16 challenges.',
    href: '#problems',
    icon: ListChecks,
  },
]

interface StoryStep {
  num: string
  title: string
  desc: string
  href: string
  icon: LucideIcon
}

interface StoryCueCardProps {
  step: StoryStep
  shouldReduceMotion: boolean | null
}

function StoryCueCard({ step, shouldReduceMotion }: StoryCueCardProps) {
  const Icon = step.icon
  const cardRef = useRef<HTMLAnchorElement>(null)

  const handleMouseMove = (e: MouseEvent<HTMLAnchorElement>) => {
    if (shouldReduceMotion || !cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    cardRef.current.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    cardRef.current.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }

  return (
    <a
      ref={cardRef}
      href={step.href}
      onMouseMove={handleMouseMove}
      className="group relative flex items-start gap-3.5 overflow-hidden rounded-xl border border-border bg-card/80 px-4 py-3.5 backdrop-blur-sm transition-[border-color,background-color,transform] duration-150 hover:-translate-y-0.5 hover:border-brand-border hover:bg-card active:translate-y-0 active:scale-[0.985]"
    >
      {!shouldReduceMotion && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-xl opacity-0 transition-opacity duration-200 group-hover:opacity-100"
            style={{
              background:
                'radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), color-mix(in srgb, var(--brand-primary) 10%, transparent), transparent 70%)',
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-xl p-[1px] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
            style={{
              background:
                'radial-gradient(170px circle at var(--mx, 50%) var(--my, 50%), color-mix(in srgb, var(--brand-primary) 65%, transparent), transparent 70%)',
              WebkitMask:
                'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
              WebkitMaskComposite: 'xor',
              mask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
              maskComposite: 'exclude',
            }}
          />
        </>
      )}
      <span className="relative z-10 mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-elevated text-brand transition-colors group-hover:border-brand-border group-hover:bg-brand-muted">
        <Icon size={15} />
      </span>
      <div className="relative z-10 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] text-text-muted tabular-nums">
            {step.num}
          </span>
          <span className="text-[13.5px] font-semibold text-text-primary transition-colors group-hover:text-brand">
            {step.title}
          </span>
        </div>
        <p className="mt-0.5 text-[12.5px] text-text-secondary">
          {step.desc}
        </p>
      </div>
    </a>
  )
}

interface LandingHeroProps {
  isDark: boolean
  isSignedIn: boolean
}

export default function LandingHero({ isDark, isSignedIn }: LandingHeroProps) {
  const xrayContainerRef = useRef<HTMLDivElement>(null)
  const xraySurfaceRef = useRef<HTMLDivElement>(null)
  const shouldReduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: xrayContainerRef,
    offset: ['start end', 'center center'],
  })

  const xrayScale = useTransform(scrollYProgress, [0, 1], [0.97, 1])
  const xrayY = useTransform(scrollYProgress, [0, 1], [22, 0])

  return (
    <section className="relative overflow-hidden bg-canvas px-5 pt-20 pb-20 sm:pt-28 sm:pb-28">
      {/* Subtle architectural grid backdrop */}
      <div
        className="hero-grid-bg pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          maskImage: 'radial-gradient(ellipse 85% 68% at 50% 22%, black 18%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse 85% 68% at 50% 22%, black 18%, transparent 80%)',
        }}
      />

      {/* Signature LaserFlow WebGL2 beam — restrained haze for sharp dark contrast */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <LaserFlow
          surfaceRef={xraySurfaceRef}
          beamPosition={0.82}
          color={isDark ? '#D4D4D8' : '#18181B'}
          theme={isDark ? 'dark' : 'light'}
          intensity={isDark ? 0.92 : 1.45}
          beamWidth={isDark ? 1.1 : 1.35}
          flare={isDark ? 1.25 : 1.5}
          spread={isDark ? 1.55 : 1.75}
          spill={isDark ? 0.75 : 1.05}
          fog={isDark ? 0.07 : 0.18}
          dust={isDark ? 0.55 : 0.95}
          streaks={isDark ? 0.95 : 1.4}
          dots={isDark ? 0.35 : 0.6}
          pulse={isDark ? 0.85 : 1.15}
          speed={0.95}
          mouseInteraction={true}
          intro={true}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1160px] text-center">
        <motion.h1
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: EASE_OUT }}
          className="hero-shine-text mx-auto max-w-[16ch] font-serif text-[clamp(3rem,6.2vw,4.9rem)] leading-[1.03] font-normal tracking-[-0.025em]"
        >
          See every clause run.
        </motion.h1>

        <motion.p
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08, ease: EASE_OUT }}
          className="mx-auto mt-5 max-w-[54ch] text-[17px] leading-[1.6] text-text-secondary"
        >
          Practice PostgreSQL 16 in your browser with live EXPLAIN plans and hints that never spoil the answer.
        </motion.p>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, delay: 0.14, ease: EASE_OUT }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <StarBorder
            as={Link}
            to={isSignedIn ? '/dashboard' : '/auth/register'}
            theme={isDark ? 'dark' : 'light'}
            color={isDark ? '#D4D4D8' : '#18181B'}
            trailColor={isDark ? '#FAFAFA' : '#71717A'}
            backgroundColor={isDark ? '#111113' : '#141413'}
            textColor={isDark ? '#FAFAFA' : '#FAF8F4'}
            borderColor={isDark ? 'rgba(255,255,255,0.16)' : 'rgba(20,20,19,0.28)'}
            hover="lap"
            clickPulse
            glow={isDark ? 0.68 : 0.78}
            radius={10}
            className="btn-sheen group h-11 active:scale-[0.97]"
            innerClassName="h-full whitespace-nowrap px-6 text-sm font-semibold"
          >
            <span>Start practising</span>
            <ArrowRight
              size={15}
              className="transition-transform duration-150 ease-out group-hover:translate-x-0.5"
            />
          </StarBorder>
          <Link
            to="/xray"
            className="btn-sheen group inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-border-strong bg-canvas/85 px-6 text-sm font-medium text-text-primary backdrop-blur-sm transition-[background-color,border-color,transform] duration-150 hover:border-brand/50 hover:bg-subtle active:scale-[0.97]"
          >
            <span>Open Query X-ray</span>
            <ArrowRight
              size={15}
              className="text-text-secondary transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:text-text-primary"
            />
          </Link>
        </motion.div>

        {/* Live QueryXRay — target surface for LaserFlow beam spill */}
        <div id="story-xray" ref={xrayContainerRef} className="mt-16 text-left">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.56, delay: 0.2, ease: EASE_OUT }}
          >
            <motion.div
              style={
                shouldReduceMotion
                  ? undefined
                  : { scale: xrayScale, y: xrayY, transformOrigin: '50% 0%' }
              }
              className="will-change-transform"
            >
              <div
                ref={xraySurfaceRef}
                className="overflow-hidden rounded-[18px] border border-border-strong/70 bg-canvas shadow-[0_28px_80px_-28px_rgba(0,0,0,0.65)]"
              >
                <QueryXRay />
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Guided story progression bar beneath hero */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.28, ease: EASE_OUT }}
          className="mt-10 grid grid-cols-1 gap-3 text-left sm:grid-cols-3"
        >
          {STORY_STEPS.map((step) => (
            <StoryCueCard
              key={step.num}
              step={step}
              shouldReduceMotion={shouldReduceMotion}
            />
          ))}
        </motion.div>
      </div>
    </section>
  )
}
