import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Sun, Moon } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import Needle from '@/components/mascot/Needle'
import EngravingFooterArt from '@/components/landing/EngravingFooterArt'

interface LandingClosingProps {
  isDark: boolean
  isSignedIn: boolean
}

export default function LandingClosing({ isDark, isSignedIn }: LandingClosingProps) {
  const { toggleTheme } = useTheme()
  const [logoHover, setLogoHover] = useState(false)

  // Banknote engraving palette:
  // Light: cobalt ink (#1E3D8F) on warm plain cream (#F2EAD6)
  // Dark:  pale cobalt-silver ink (#92AEFA) on deep midnight slate (#0A0B10)
  const paperBg = isDark ? '#0A0B10' : '#F2EAD6'
  const inkColor = isDark ? '#92AEFA' : '#1E3D8F'
  const headingColor = isDark ? '#F1F5FF' : '#152A63'
  const bodyColor = isDark ? '#9AA6C4' : '#3C4866'
  const borderColor = isDark ? 'rgba(146, 174, 250, 0.16)' : 'rgba(30, 61, 143, 0.18)'

  return (
    <footer
      style={
        {
          backgroundColor: paperBg,
          color: inkColor,
          borderTopColor: borderColor,
          '--engraving-paper': paperBg,
        } as React.CSSProperties
      }
      className="relative overflow-hidden border-t transition-colors duration-200"
    >
      {/* Top plain paper band reserved cleanly for brand & footer links */}
      <div className="relative z-10 mx-auto max-w-[1160px] px-5 pt-16 pb-8 sm:pt-20 sm:pb-10">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand column */}
          <div className="md:col-span-5">
            <Link
              to="/"
              onMouseEnter={() => setLogoHover(true)}
              onMouseLeave={() => setLogoHover(false)}
              style={{ color: headingColor }}
              className="inline-flex items-center gap-2.5 font-serif text-[26px] leading-none font-normal tracking-[-0.02em] transition-opacity hover:opacity-85"
            >
              <Needle state={logoHover ? 'correct' : 'idle'} size={24} />
              <span>SQL Compass</span>
            </Link>

            <p
              style={{ color: bodyColor }}
              className="mt-4 max-w-[34ch] text-[14px] leading-[1.6]"
            >
              Practice real PostgreSQL 16 challenges with live clause X-ray, EXPLAIN metrics, and leak-free hints.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-[13px]" style={{ color: bodyColor }}>
              <span>© {new Date().getFullYear()} SQL Compass</span>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
                style={{ borderColor, color: headingColor }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium transition-opacity hover:opacity-80"
              >
                {isDark ? <Sun size={12} /> : <Moon size={12} />}
                <span>{isDark ? 'Light paper' : 'Dark slate'}</span>
              </button>
            </div>
          </div>

          {/* 3 editorial link columns matching the Aboard rhythm */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7 md:justify-items-start md:pl-12">
            <div>
              <h3
                style={{ color: headingColor }}
                className="font-serif text-[17px] font-normal tracking-[-0.01em]"
              >
                Product
              </h3>
              <ul className="mt-4 space-y-2.5 text-[14px]" style={{ color: bodyColor }}>
                <li>
                  <Link to={isSignedIn ? '/dashboard' : '/auth/register'} className="transition-opacity hover:opacity-70">
                    Start practising
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard" className="transition-opacity hover:opacity-70">
                    Challenges
                  </Link>
                </li>
                <li>
                  <Link to="/xray" className="transition-opacity hover:opacity-70">
                    Query X-ray
                  </Link>
                </li>
                <li>
                  <Link to="/profile" className="transition-opacity hover:opacity-70">
                    Progress
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3
                style={{ color: headingColor }}
                className="font-serif text-[17px] font-normal tracking-[-0.01em]"
              >
                Platform
              </h3>
              <ul className="mt-4 space-y-2.5 text-[14px]" style={{ color: bodyColor }}>
                <li>
                  <a href="#story-bento" className="transition-opacity hover:opacity-70">
                    Hint Pipeline
                  </a>
                </li>
                <li>
                  <a href="#story-sandbox" className="transition-opacity hover:opacity-70">
                    Safe Sandbox
                  </a>
                </li>
                <li>
                  <a href="#mcp" className="inline-flex items-center gap-1 transition-opacity hover:opacity-70">
                    <span>MCP Server</span>
                    <ArrowUpRight size={13} />
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3
                style={{ color: headingColor }}
                className="font-serif text-[17px] font-normal tracking-[-0.01em]"
              >
                Resources
              </h3>
              <ul className="mt-4 space-y-2.5 text-[14px]" style={{ color: bodyColor }}>
                <li>
                  <a href="#faq" className="transition-opacity hover:opacity-70">
                    FAQ
                  </a>
                </li>
                <li>
                  <Link to="/privacy" className="transition-opacity hover:opacity-70">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="transition-opacity hover:opacity-70">
                    Terms
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Wide banknote-style surveyor's landscape engraving (zero text/letters/numbers) */}
      <div className="relative -mt-6 w-full sm:-mt-10">
        <EngravingFooterArt />
      </div>
    </footer>
  )
}
