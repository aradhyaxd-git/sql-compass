import { Link } from 'react-router-dom'
import { Sun, Moon } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { useAuth } from '@/context/AuthContext'

export function BrandMark() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0 text-brand"
    >
      <circle cx="12" cy="12" r="9.5" />
      <polygon points="16,8 14,14 8,16 10,10" fill="currentColor" fillOpacity="0.16" />
    </svg>
  )
}

export default function LandingNav() {
  const { theme, toggleTheme } = useTheme()
  const { isSignedIn } = useAuth()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-4 px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold tracking-tight text-text-primary"
        >
          <BrandMark />
          <span>SQL Compass</span>
        </Link>

        <nav aria-label="Primary navigation" className="flex items-center gap-2 sm:gap-4">
          <Link
            to="/dashboard"
            className="text-[13px] font-medium text-text-secondary transition-[color] duration-[120ms] hover:text-text-primary"
          >
            Challenges
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-border bg-subtle text-text-secondary transition-[color,background-color] duration-[120ms] hover:text-text-primary"
          >
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          </button>

          {!isSignedIn && (
            <Link
              to="/auth/login"
              className="hidden text-[13px] font-medium text-text-secondary transition-[color] duration-[120ms] hover:text-text-primary sm:inline"
            >
              Sign in
            </Link>
          )}

          <Link
            to={isSignedIn ? '/dashboard' : '/auth/register'}
            className="inline-flex h-8 items-center rounded-md border border-brand bg-brand px-3.5 text-[13px] font-semibold text-brand-on transition-[background-color,border-color] duration-[120ms] hover:bg-brand-hover hover:border-brand-hover"
          >
            Start practising
          </Link>
        </nav>
      </div>
    </header>
  )
}
