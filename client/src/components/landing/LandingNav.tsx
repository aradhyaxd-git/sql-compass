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
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="24" height="24" rx="6" className="fill-cta" />
      <path
        d="M16.5 7.5L13.9 13.9L7.5 16.5L10.1 10.1L16.5 7.5Z"
        className="fill-cta-fg"
      />
      <circle cx="12" cy="12" r="1.4" className="fill-brand" />
    </svg>
  )
}

export default function LandingNav() {
  const { theme, toggleTheme } = useTheme()
  const { isSignedIn } = useAuth()

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1180px] items-center justify-between gap-4 px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-[15px] font-semibold tracking-[-0.02em] text-text-primary"
        >
          <BrandMark />
          <span>SQL Compass</span>
        </Link>

        <nav aria-label="Primary navigation" className="flex items-center gap-2 sm:gap-5">
          <Link
            to="/dashboard"
            className="text-[13px] font-medium text-text-muted transition-[color] duration-[120ms] hover:text-text-primary"
          >
            Challenges
          </Link>
          <a
            href="#how-it-works"
            className="hidden text-[13px] font-medium text-text-muted transition-[color] duration-[120ms] hover:text-text-primary sm:inline"
          >
            How it works
          </a>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-border bg-card text-text-secondary transition-[background-color,color] duration-[120ms] hover:bg-subtle hover:text-text-primary"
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
            className="inline-flex h-8 items-center rounded-md bg-cta px-3.5 text-[13px] font-medium text-cta-fg transition-[background-color,transform] duration-[120ms] hover:bg-cta-hover active:scale-[0.98]"
          >
            Start practising
          </Link>
        </nav>
      </div>
    </header>
  )
}
