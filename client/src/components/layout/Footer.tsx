import { Link } from 'react-router-dom'
import Needle from '@/components/mascot/Needle'

export default function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-text-muted">
        <Link to="/" className="inline-flex items-center gap-2 font-medium text-text-primary transition-opacity hover:opacity-85">
          <Needle state="idle" size={20} />
          <span>SQL Compass</span>
        </Link>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5">
          <Link to="/dashboard" className="transition-[color] duration-[120ms] hover:text-text-primary">
            Challenges
          </Link>
          <Link to="/profile" className="transition-[color] duration-[120ms] hover:text-text-primary">
            Progress
          </Link>
          <a
            href="https://github.com/aradhyaxd-git/sql-compass"
            target="_blank"
            rel="noreferrer"
            className="transition-[color] duration-[120ms] hover:text-text-primary"
          >
            GitHub
          </a>
          <Link to="/privacy" className="transition-[color] duration-[120ms] hover:text-text-primary">
            Privacy
          </Link>
          <Link to="/terms" className="transition-[color] duration-[120ms] hover:text-text-primary">
            Terms
          </Link>
        </nav>
      </div>
    </footer>
  )
}
