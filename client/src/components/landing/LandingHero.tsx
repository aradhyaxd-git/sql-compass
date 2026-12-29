import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import Antigravity from '@/components/ui/Antigravity'
import StarBorder from '@/components/ui/StarBorder'
import QueryXRay from '@/components/xray/QueryXRay'

const EASE_OUT = [0.23, 1, 0.32, 1] as const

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

  const xrayScale = useTransform(scrollYProgress, [0, 1], [0.96, 1])
  const xrayY = useTransform(scrollYProgress, [0, 1], [28, 0])

  return (
    <section className="relative overflow-hidden bg-canvas px-5 pt-20 pb-20 sm:pt-28 sm:pb-28">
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
          opacity={isDark ? 0.52 : 0.34}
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
          transition={{ duration: 0.44, ease: EASE_OUT }}
          className="mx-auto max-w-[16ch] font-serif text-[clamp(3rem,6vw,4.75rem)] leading-[1.03] font-normal tracking-[-0.025em] text-text-primary"
        >
          See every clause run.
        </motion.h1>

        <motion.p
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.06, ease: EASE_OUT }}
          className="mx-auto mt-5 max-w-[52ch] text-[17px] leading-[1.6] text-text-secondary"
        >
          Practice PostgreSQL 16 in your browser with live EXPLAIN plans and hints that never spoil the answer.
        </motion.p>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.11, ease: EASE_OUT }}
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
            glow={isDark ? 0.55 : 0.35}
            radius={10}
            className="group h-11 active:scale-[0.97]"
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
            className="group inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-border-strong bg-canvas/85 px-6 text-sm font-medium text-text-primary backdrop-blur-sm transition-[background-color,border-color,transform] duration-150 hover:border-brand/40 hover:bg-subtle active:scale-[0.97]"
          >
            <span>Open Query X-ray</span>
            <ArrowRight
              size={15}
              className="text-text-secondary transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:text-text-primary"
            />
          </Link>
        </motion.div>

        <div ref={xrayContainerRef} className="mt-14 text-left">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.48, delay: 0.16, ease: EASE_OUT }}
          >
            <motion.div
              style={
                shouldReduceMotion
                  ? undefined
                  : { scale: xrayScale, y: xrayY, transformOrigin: '50% 0%' }
              }
              className="will-change-transform"
            >
              <QueryXRay />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
