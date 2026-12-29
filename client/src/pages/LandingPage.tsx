import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useSpring } from 'framer-motion'
import { Sun, Moon, Command } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { useAuth } from '@/context/AuthContext'
import Needle from '@/components/mascot/Needle'
import CommandPalette from '@/components/ui/CommandPalette'
import LandingHero from '@/components/landing/LandingHero'
import LandingStackStrip from '@/components/landing/LandingStackStrip'
import LandingBento from '@/components/landing/LandingBento'
import LandingSandbox from '@/components/landing/LandingSandbox'
import LandingProblems from '@/components/landing/LandingProblems'
import LandingFaq from '@/components/landing/LandingFaq'
import LandingClosing from '@/components/landing/LandingClosing'

export default function Landing() {
  const { theme, toggleTheme } = useTheme()
  const { isSignedIn } = useAuth()
  const isDark = theme === 'dark'

  const [paletteOpen, setPaletteOpen] = useState(false)
  const [logoHover, setLogoHover] = useState(false)

  const { scrollYProgress } = useScroll()
  const navProgress = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  })

  return (
    <div className="min-h-[100dvh] bg-canvas text-text-primary transition-colors duration-200">
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />

      <header className="sticky top-0 z-40 border-b border-border bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-4 px-5">
          <Link
            to="/"
            onMouseEnter={() => setLogoHover(true)}
            onMouseLeave={() => setLogoHover(false)}
            className="inline-flex shrink-0 items-center gap-2.5 text-[15px] font-semibold text-text-primary transition-opacity hover:opacity-90"
          >
            <Needle state={logoHover ? 'correct' : 'idle'} size={24} />
            <span>SQL Compass</span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 text-[13.5px] font-medium text-text-secondary md:flex"
          >
            <Link
              to="/dashboard"
              className="rounded-md px-3 py-1.5 transition-colors hover:bg-subtle hover:text-text-primary"
            >
              Challenges
            </Link>
            <Link
              to="/xray"
              className="rounded-md px-3 py-1.5 transition-colors hover:bg-subtle hover:text-text-primary"
            >
              Query X-ray
            </Link>
            <a
              href="#mcp"
              className="rounded-md px-3 py-1.5 transition-colors hover:bg-subtle hover:text-text-primary"
            >
              MCP
            </a>
            <a
              href="#faq"
              className="rounded-md px-3 py-1.5 transition-colors hover:bg-subtle hover:text-text-primary"
            >
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
              className="hidden h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-card px-3 font-mono text-xs text-text-secondary transition-colors hover:border-brand/50 hover:text-text-primary active:scale-[0.96] sm:inline-flex"
            >
              <Command size={12} />
              <span>K</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border-strong bg-card text-text-secondary transition-colors hover:border-brand/50 hover:text-text-primary active:scale-[0.92]"
            >
              {isDark ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <Link
              to={isSignedIn ? '/dashboard' : '/auth/register'}
              className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-lg bg-cta px-4 text-[13px] font-semibold text-cta-fg transition-colors hover:bg-cta-hover active:scale-[0.96]"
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
        <LandingStackStrip />
        <LandingBento />
        <LandingSandbox />
        <LandingProblems />
        <LandingFaq />
        <LandingClosing isDark={isDark} isSignedIn={isSignedIn} />
      </main>
    </div>
  )
}
