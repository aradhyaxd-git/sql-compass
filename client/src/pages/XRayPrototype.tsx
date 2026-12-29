import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Sun, Moon, ArrowLeft } from 'lucide-react'
import QueryXRay from '@/components/xray/QueryXRay'
import Needle from '@/components/mascot/Needle'

export default function XRayPrototype() {
  const [mode, setMode] = useState<'dark' | 'light'>('dark')

  useEffect(() => {
    const id = 'warm-instrument-fonts'
    let link = document.getElementById(id) as HTMLLinkElement | null
    if (!link) {
      link = document.createElement('link')
      link.id = id
      link.rel = 'stylesheet'
      document.head.appendChild(link)
    }
    link.href =
      'https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600&family=Geist:wght@400;500;600&family=Source+Serif+4:opsz,wght@8..60,400..500&display=swap'
  }, [])

  const vars =
    mode === 'dark'
      ? ({
          '--xi-canvas': '#100E0C',
          '--xi-surface': '#181512',
          '--xi-elevated': '#211D19',
          '--xi-recessed': '#0C0A09',
          '--xi-text': '#F4EFE6',
          '--xi-secondary': '#C8BFAF',
          '--xi-muted': '#A69D8F',
          '--xi-accent': '#3FD0B6',
          '--xi-accent-soft': 'rgba(63, 208, 182, 0.13)',
          '--xi-kw': '#3FD0B6',
          '--xi-fn': '#E9B25F',
          '--xi-str': '#86EFAC',
          '--xi-num': '#F07F6A',
          '--xi-error': '#F07F6A',
          '--xi-error-soft': 'rgba(240, 127, 106, 0.14)',
          '--xi-rule': 'rgba(244, 239, 230, 0.11)',
          '--xi-rule-strong': 'rgba(244, 239, 230, 0.22)',
          '--xi-highlight': 'inset 0 1px 0 rgba(244, 239, 230, 0.08)',
          '--xi-shadow-panel': '0 16px 40px -12px rgba(0, 0, 0, 0.65), 0 2px 6px rgba(0, 0, 0, 0.45)',
          '--xi-shadow-recessed': 'inset 0 1px 3px rgba(0, 0, 0, 0.55)',
          '--xi-grid': 'rgba(244, 239, 230, 0.025)',
        } as React.CSSProperties)
      : ({
          '--xi-canvas': '#F7F3EC',
          '--xi-surface': '#FFFDF8',
          '--xi-elevated': '#F2EDE4',
          '--xi-recessed': '#EFEAE1',
          '--xi-text': '#1C1915',
          '--xi-secondary': '#4A443B',
          '--xi-muted': '#5C554B',
          '--xi-accent': '#0B7268',
          '--xi-accent-soft': 'rgba(11, 114, 104, 0.1)',
          '--xi-kw': '#0B7268',
          '--xi-fn': '#8A5708',
          '--xi-str': '#166534',
          '--xi-num': '#B23A2A',
          '--xi-error': '#B23A2A',
          '--xi-error-soft': 'rgba(178, 58, 42, 0.1)',
          '--xi-rule': 'rgba(28, 25, 21, 0.11)',
          '--xi-rule-strong': 'rgba(28, 25, 21, 0.22)',
          '--xi-highlight': 'inset 0 1px 0 rgba(255, 255, 255, 0.85)',
          '--xi-shadow-panel': '0 14px 36px -14px rgba(28, 25, 21, 0.16), 0 2px 6px rgba(28, 25, 21, 0.06)',
          '--xi-shadow-recessed': 'inset 0 1px 2px rgba(28, 25, 21, 0.08)',
          '--xi-grid': 'rgba(28, 25, 21, 0.035)',
        } as React.CSSProperties)

  return (
    <div
      style={{
        ...vars,
        backgroundColor: 'var(--xi-canvas)',
        backgroundImage:
          'linear-gradient(to right, var(--xi-grid) 1px, transparent 1px), linear-gradient(to bottom, var(--xi-grid) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
        color: 'var(--xi-text)',
        fontFamily: "'Geist', -apple-system, BlinkMacSystemFont, sans-serif",
        fontSize: '15px',
        minHeight: '100dvh',
      }}
    >
      <div className="mx-auto max-w-[1180px] px-5 py-8 sm:py-12">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border"
              style={{ borderColor: 'var(--xi-rule-strong)', color: 'var(--xi-text)' }}
              aria-label="Back to home"
            >
              <ArrowLeft size={16} />
            </Link>
            <div className="flex items-center gap-2.5" style={{ fontSize: '15px', fontWeight: 500 }}>
              <Needle state="idle" size={24} />
              <span>SQL Compass · Query X-ray</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMode((m) => (m === 'dark' ? 'light' : 'dark'))}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border px-3.5"
            style={{
              fontSize: '13px',
              fontWeight: 500,
              background: 'var(--xi-surface)',
              borderColor: 'var(--xi-rule-strong)',
              color: 'var(--xi-text)',
            }}
          >
            {mode === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            <span>{mode === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </button>
        </div>

        <header className="mb-8">
          <h1
            style={{
              fontFamily: "'Source Serif 4', Georgia, serif",
              fontSize: '56px',
              fontWeight: 450,
              fontOpticalSizing: 'auto',
              letterSpacing: '-0.01em',
              lineHeight: 1.1,
              color: 'var(--xi-text)',
            }}
          >
            See what your query does.
          </h1>
          <p
            className="mt-3 max-w-[58ch]"
            style={{
              fontFamily: "'Geist', -apple-system, BlinkMacSystemFont, sans-serif",
              fontSize: '17px',
              lineHeight: 1.6,
              color: 'var(--xi-secondary)',
            }}
          >
            Real seeded challenge: <strong style={{ color: 'var(--xi-text)', fontWeight: 500 }}>Top Customers by Revenue</strong>. Step through logical execution order with the clause tabs, slider, or <kbd className="rounded border px-1.5 py-0.5" style={{ fontFamily: "'Geist Mono', monospace", fontSize: '13px', borderColor: 'var(--xi-rule-strong)', color: 'var(--xi-text)' }}>←</kbd> <kbd className="rounded border px-1.5 py-0.5" style={{ fontFamily: "'Geist Mono', monospace", fontSize: '13px', borderColor: 'var(--xi-rule-strong)', color: 'var(--xi-text)' }}>→</kbd> arrow keys.
          </p>
        </header>

        <QueryXRay />
      </div>
    </div>
  )
}
