import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Lenis from 'lenis'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { Sun, Moon, Command } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { useAuth } from '@/context/AuthContext'
import Needle from '@/components/mascot/Needle'
import CommandPalette from '@/components/ui/CommandPalette'
import AnimatedContent from '@/components/ui/AnimatedContent'
import LandingHero from '@/components/landing/LandingHero'
import LandingStackStrip from '@/components/landing/LandingStackStrip'
import LandingBento from '@/components/landing/LandingBento'
import LandingProblems from '@/components/landing/LandingProblems'
import LandingFaq from '@/components/landing/LandingFaq'
import LandingClosing from '@/components/landing/LandingClosing'

type NavItem =
  | { label: string; to: string; kind: 'route' }
  | { label: string; href: string; kind: 'hash' }

const NAV_ITEMS: NavItem[] = [
  { label: 'Challenges', to: '/dashboard', kind: 'route' },
  { label: 'Query X-ray', to: '/xray', kind: 'route' },
  { label: 'MCP', href: '#mcp', kind: 'hash' },
  { label: 'FAQ', href: '#faq', kind: 'hash' },
]

export default function Landing() {
  const { theme, toggleTheme } = useTheme()
  const { isSignedIn } = useAuth()
  const isDark = theme === 'dark'
  const shouldReduceMotion = useReducedMotion()

  const [paletteOpen, setPaletteOpen] = useState(false)
  const [logoHover, setLogoHover] = useState(false)
  const [hoveredNav, setHoveredNav] = useState<string | null>(null)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (shouldReduceMotion) return undefined
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    })
    lenis.on('scroll', ScrollTrigger.update)
    let rafId = 0
    const raf = (time: number) => {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)
    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [shouldReduceMotion])

  const { scrollYProgress } = useScroll()
  const navProgress = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  })

  return (
    <div className="paper-grain min-h-[100dvh] bg-canvas text-text-primary transition-colors duration-200">
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />

      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-200 ${
          scrolled
            ? 'border-border-strong bg-canvas/95 shadow-[0_6px_24px_-16px_rgba(0,0,0,0.28)]'
            : 'border-border bg-canvas/80'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-4 px-5">
          <Link
            to="/"
            onMouseEnter={() => setLogoHover(true)}
            onMouseLeave={() => setLogoHover(false)}
            onFocus={() => setLogoHover(true)}
            onBlur={() => setLogoHover(false)}
            className="inline-flex shrink-0 items-center gap-2.5 rounded-md text-[15px] font-semibold tracking-[-0.015em] text-text-primary transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            <Needle state={logoHover ? 'correct' : 'idle'} size={24} />
            <span>SQL Compass</span>
          </Link>

          <nav
            aria-label="Primary navigation"
            onMouseLeave={() => setHoveredNav(null)}
            className="hidden items-center gap-1 text-[13.5px] font-medium text-text-secondary md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isHovered = hoveredNav === item.label
              const linkClassName =
                'relative isolate rounded-md px-3 py-1.5 transition-colors duration-150 hover:text-text-primary focus-visible:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50'

              const pill = isHovered ? (
                <motion.span
                  layoutId="nav-hover-pill"
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 420, damping: 34, mass: 0.6 }
                  }
                  className="absolute inset-0 -z-10 rounded-md bg-subtle"
                  aria-hidden="true"
                />
              ) : null

              if (item.kind === 'route') {
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    onMouseEnter={() => setHoveredNav(item.label)}
                    onFocus={() => setHoveredNav(item.label)}
                    onBlur={() => setHoveredNav(null)}
                    className={linkClassName}
                  >
                    {pill}
                    {item.label}
                  </Link>
                )
              }

              return (
                <a
                  key={item.label}
                  href={item.href}
                  onMouseEnter={() => setHoveredNav(item.label)}
                  onFocus={() => setHoveredNav(item.label)}
                  onBlur={() => setHoveredNav(null)}
                  className={linkClassName}
                >
                  {pill}
                  {item.label}
                </a>
              )
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
              className="hidden h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-card px-3 font-mono text-xs text-text-secondary transition-[border-color,background-color,color,transform] duration-150 hover:border-brand/50 hover:bg-subtle hover:text-text-primary active:scale-[0.96] sm:inline-flex"
            >
              <Command size={12} />
              <span>K</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
              className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-border-strong bg-card text-text-secondary transition-[border-color,background-color,color,transform] duration-150 hover:border-brand/50 hover:bg-subtle hover:text-text-primary active:scale-[0.92]"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={isDark ? 'sun' : 'moon'}
                  initial={
                    shouldReduceMotion
                      ? false
                      : { opacity: 0, rotate: -35, scale: 0.72 }
                  }
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={
                    shouldReduceMotion
                      ? undefined
                      : { opacity: 0, rotate: 35, scale: 0.72 }
                  }
                  transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                  className="inline-flex items-center justify-center"
                >
                  {isDark ? <Sun size={15} /> : <Moon size={15} />}
                </motion.span>
              </AnimatePresence>
            </button>
            <Link
              to={isSignedIn ? '/dashboard' : '/auth/register'}
              className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-lg bg-cta px-4 text-[13px] font-semibold text-cta-fg shadow-xs transition-[background-color,transform] duration-150 hover:bg-cta-hover active:scale-[0.96]"
            >
              Start practising
            </Link>
          </div>
        </div>
        <motion.div
          style={{ scaleX: navProgress, transformOrigin: '0% 50%' }}
          className="h-[2px] w-full bg-brand"
          aria-hidden="true"
        />
      </header>

      <main>
        <LandingHero isDark={isDark} isSignedIn={isSignedIn} />
        <AnimatedContent distance={22} duration={0.48} threshold={0.04} ease="power3.out">
          <LandingStackStrip />
        </AnimatedContent>
        <AnimatedContent distance={28} duration={0.55} threshold={0.06} ease="power3.out">
          <LandingBento />
        </AnimatedContent>
        <AnimatedContent distance={28} duration={0.55} threshold={0.06} ease="power3.out">
          <LandingProblems />
        </AnimatedContent>
        <AnimatedContent distance={24} duration={0.5} threshold={0.06} ease="power3.out">
          <LandingFaq />
        </AnimatedContent>
        <AnimatedContent distance={24} duration={0.55} threshold={0.06} ease="power3.out">
          <LandingClosing isDark={isDark} isSignedIn={isSignedIn} />
        </AnimatedContent>
      </main>
    </div>
  )
}
