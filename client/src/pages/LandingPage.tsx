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
        <div className="mx-auto flex h-14 max-w-[1160px] items-center justify-between gap-3 px-5">
          <Link
            to="/"
            onMouseEnter={() => setLogoHover(true)}
            onMouseLeave={() => setLogoHover(false)}
            className="inline-flex shrink-0 items-center gap-2 text-[15px] font-semibold text-text-primary"
          >
            <Needle state={logoHover ? 'correct' : 'idle'} size={22} />
            <span>SQL Compass</span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-[13px] font-medium text-text-secondary md:flex"
          >
            <Link to="/dashboard" className="transition-colors hover:text-text-primary">
              Challenges
            </Link>
            <Link to="/xray" className="transition-colors hover:text-text-primary">
              Query X-ray
            </Link>
            <a href="#mcp" className="transition-colors hover:text-text-primary">
              MCP
            </a>
            <a href="#faq" className="transition-colors hover:text-text-primary">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
              className="hidden h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border-strong bg-card px-2.5 font-mono text-xs text-text-secondary transition-colors hover:text-text-primary active:scale-[0.96] sm:inline-flex"
            >
              <Command size={12} />
              <span>K</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-border-strong bg-card text-text-secondary transition-colors hover:text-text-primary active:scale-[0.92]"
            >
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </button>
            <Link
              to={isSignedIn ? '/dashboard' : '/auth/register'}
              className="inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-md bg-cta px-3.5 text-[13px] font-semibold text-cta-fg transition-colors hover:bg-cta-hover active:scale-[0.97]"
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
        <LandingProblems />
        <LandingFaq />
        <LandingClosing isDark={isDark} isSignedIn={isSignedIn} />
      </main>
    </div>
  )
}
