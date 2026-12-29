import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, Layers, Cpu, ShieldCheck } from 'lucide-react'
import Antigravity from '@/components/ui/Antigravity'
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
    title: 'Break queries safely',
    desc: 'Isolated PostgreSQL 16 rollbacks.',
    href: '#story-sandbox',
    icon: ShieldCheck,
  },
]

interface LandingHeroProps {
  isDark: boolean
  isSignedIn: boolean
}

export default function LandingHero({ isDark, isSignedIn }: LandingHeroProps) {
  const xrayContainerRef = useRef<HTMLDivElement>(null)
  const shouldReduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: xrayContainerRef,
    offset: ['start end', 'center center'],
  })

  const xrayScale = useTransform(scrollYProgress, [0, 1], [0.965, 1])
  const xrayY = useTransform(scrollYProgress, [0, 1], [26, 0])

  return (
    <section className="relative overflow-hidden bg-canvas px-5 pt-20 pb-20 sm:pt-28 sm:pb-28">
      {/* Architectural grid background */}
      <div
        className="hero-grid-bg pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          maskImage: 'radial-gradient(ellipse 85% 68% at 50% 22%, black 18%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse 85% 68% at 50% 22%, black 18%, transparent 80%)',
        }}
      />

      {/* Ambient copper horizon light behind the hero workbench */}
      <div
        className="pointer-events-none absolute inset-x-0 top-[26%] mx-auto h-[420px] max-w-[980px] rounded-full blur-[120px]"
        aria-hidden="true"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(224,122,95,0.22) 0%, rgba(224,122,95,0.06) 45%, transparent 72%)'
            : 'radial-gradient(circle, rgba(194,97,63,0.14) 0%, rgba(194,97,63,0.04) 48%, transparent 75%)',
        }}
      />

      {/* Seamless radial Antigravity particle field */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          maskImage: 'radial-gradient(ellipse 92% 72% at 50% 24%, black 22%, transparent 82%)',
          WebkitMaskImage: 'radial-gradient(ellipse 92% 72% at 50% 24%, black 22%, transparent 82%)',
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
          count={900}
          magnetRadius={19}
          ringRadius={17}
          particleSize={0.95}
          ambient={0.14}
          opacity={isDark ? 0.56 : 0.34}
          autoAnimate={true}
          interactive={true}
          clickRipple={true}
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
            color={isDark ? '#E07A5F' : '#C2613F'}
            trailColor={isDark ? '#FFFFFF' : '#141413'}
            backgroundColor={isDark ? '#141414' : '#141413'}
            textColor={isDark ? '#FFFFFF' : '#FCFBF8'}
            borderColor={isDark ? 'rgba(255,255,255,0.16)' : 'rgba(20,20,19,0.18)'}
            hover="lap"
            clickPulse
            glow={isDark ? 0.68 : 0.38}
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

        {/* Hero live QueryXRay wrapped in animated orbiting copper border beam */}
        <div id="story-xray" ref={xrayContainerRef} className="mt-14 text-left">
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
              className="beam-frame will-change-transform shadow-[0_28px_80px_-28px_rgba(0,0,0,0.62)]"
            >
              <div className="overflow-hidden rounded-[17px] bg-canvas">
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
          {STORY_STEPS.map((step) => {
            const Icon = step.icon
            return (
              <a
                key={step.num}
                href={step.href}
                className="group flex items-start gap-3.5 rounded-xl border border-border bg-card/70 px-4 py-3.5 backdrop-blur-sm transition-[border-color,background-color,transform] duration-150 hover:-translate-y-0.5 hover:border-brand-border hover:bg-card"
              >
                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-elevated text-brand transition-colors group-hover:border-brand-border group-hover:bg-brand-muted">
                  <Icon size={15} />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-text-muted tabular-nums">
                      {step.num}
                    </span>
                    <span className="text-[13.5px] font-semibold text-text-primary group-hover:text-brand transition-colors">
                      {step.title}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[12.5px] text-text-secondary">
                    {step.desc}
                  </p>
                </div>
              </a>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
