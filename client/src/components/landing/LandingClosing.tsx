import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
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
  const footerRef = useRef<HTMLElement>(null)

  // Gentle magnetic compass drift following horizontal cursor movement
  const rawAngle = useMotionValue(24)
  const needleAngle = useSpring(rawAngle, { stiffness: 90, damping: 18, mass: 0.7 })

  // Subtle scroll-linked parallax across mountains and foreground dunes
  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  })
  const parallaxFar = useTransform(scrollYProgress, [0, 1], [10, 0])
  const parallaxMid = useTransform(scrollYProgress, [0, 1], [18, 0])
  const parallaxFront = useTransform(scrollYProgress, [0, 1], [26, 0])

  // Refined archival engraving palette with restrained brass & slate-blue color accents:
  // Light: Prussian slate ink (#243B53) on warm cream paper (#F5F3EE), antique brass (#9F7A3E)
  // Dark:  cool slate-silver ink (#B8C7E0) on deep obsidian (#09090B), burnished brass (#D4B06A)
  const paperBg = isDark ? '#09090B' : '#F5F3EE'
  const inkColor = isDark ? '#A9BAD4' : '#243B53'
  const accentColor = isDark ? '#D4B06A' : '#9F7A3E'
  const washColor = isDark ? '#3B5980' : '#627D98'
  const headingColor = isDark ? '#FAFAFA' : '#102A43'
  const bodyColor = isDark ? '#9BA6B8' : '#486581'
  const borderColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(36, 59, 83, 0.14)'

  return (
    <footer
      ref={footerRef}
      onMouseMove={(e) => {
        const rect = footerRef.current?.getBoundingClientRect()
        if (!rect) return
        const ratio = (e.clientX - rect.left) / rect.width - 0.5
        rawAngle.set(24 + ratio * 18)
      }}
      onMouseLeave={() => rawAngle.set(24)}
      style={
        {
          backgroundColor: paperBg,
          color: inkColor,
          borderTopColor: borderColor,
          '--engraving-paper': paperBg,
          '--engraving-accent': accentColor,
          '--engraving-wash': washColor,
        } as React.CSSProperties
      }
      className="relative overflow-hidden border-t transition-colors duration-200"
    >
      {/* Top plain paper band reserved cleanly for brand & footer links */}
      <div className="relative z-10 mx-auto max-w-[1160px] px-5 pt-16 pb-6 sm:pt-20 sm:pb-8">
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
                  <Link
                    to={isSignedIn ? '/dashboard' : '/auth/register'}
                    className="link-underline transition-opacity hover:opacity-85"
                  >
                    Start practising
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard" className="link-underline transition-opacity hover:opacity-85">
                    Challenges
                  </Link>
                </li>
                <li>
                  <Link to="/xray" className="link-underline transition-opacity hover:opacity-85">
                    Query X-ray
                  </Link>
                </li>
                <li>
                  <Link to="/profile" className="link-underline transition-opacity hover:opacity-85">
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
                  <a href="#problems" className="transition-opacity hover:opacity-70">
                    Problem Bank
                  </a>
                </li>
                <li>
                  <a
                    href="#mcp"
                    className="inline-flex items-center gap-1 transition-opacity hover:opacity-70"
                  >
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

      {/* Wide banknote-style engraved mountains, dunes & magnetic compass */}
      <div className="relative -mt-8 w-full sm:-mt-12">
        <EngravingFooterArt
          needleAngle={needleAngle}
          parallaxFar={parallaxFar}
          parallaxMid={parallaxMid}
          parallaxFront={parallaxFront}
        />
      </div>
    </footer>
  )
}
