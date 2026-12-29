import { Link } from 'react-router-dom'
import { Sun, Moon, ArrowLeft } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import QueryXRay from '@/components/xray/QueryXRay'
import Needle from '@/components/mascot/Needle'

export default function XRayPrototype() {
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="min-h-dvh bg-canvas font-sans text-[15px] text-text-primary bg-[linear-gradient(to_right,var(--border-subtle)_1px,transparent_1px),linear-gradient(to_bottom,var(--border-subtle)_1px,transparent_1px)] bg-[size:48px_48px]">
      <div className="mx-auto max-w-[1180px] px-5 py-8 sm:py-12">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border-strong bg-card text-text-primary transition-colors hover:bg-subtle"
              aria-label="Back to home"
            >
              <ArrowLeft size={16} />
            </Link>
            <div className="flex items-center gap-2.5 text-[15px] font-medium text-text-primary">
              <Needle state="idle" size={24} />
              <span>SQL Compass · Query X-ray</span>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-border-strong bg-card px-3.5 text-[13px] font-medium text-text-primary transition-colors hover:bg-subtle"
          >
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </button>
        </div>

        <header className="mb-8">
          <h1 className="font-serif text-[44px] leading-[1.1] font-medium tracking-[-0.01em] text-text-primary sm:text-[56px]">
            See what your query does.
          </h1>
          <p className="mt-3 max-w-[58ch] font-sans text-[17px] leading-[1.6] text-text-secondary">
            Real seeded challenge: <strong className="font-medium text-text-primary">Top Customers by Revenue</strong>. Step through logical execution order with the clause tabs, slider, or{' '}
            <kbd className="rounded border border-border-strong bg-subtle px-1.5 py-0.5 font-mono text-xs text-text-primary">←</kbd>{' '}
            <kbd className="rounded border border-border-strong bg-subtle px-1.5 py-0.5 font-mono text-xs text-text-primary">→</kbd>{' '}
            arrow keys.
          </p>
        </header>

        <QueryXRay />
      </div>
    </div>
  )
}
