import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Sun, Moon, ShieldAlert, RotateCcw, CheckCircle2 } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { useAuth } from '@/context/AuthContext'
import Needle from '@/components/mascot/Needle'
import QueryXRay from '@/components/xray/QueryXRay'
import CommandPalette from '@/components/ui/CommandPalette'

const REAL_CHALLENGES = [
  { title: 'List All Employees', concept: 'SELECT', difficulty: 'Foundations' },
  { title: 'Find High Earners', concept: 'WHERE', difficulty: 'Foundations' },
  { title: 'Department Headcount', concept: 'GROUP BY', difficulty: 'Foundations' },
  { title: 'Average Salary by Department', concept: 'HAVING', difficulty: 'Intermediate' },
  { title: 'Most Recent Hires', concept: 'LIMIT', difficulty: 'Foundations' },
  { title: 'Second Highest Salary', concept: 'Subquery', difficulty: 'Advanced' },
  { title: 'Employees Without Managers', concept: 'IS NULL', difficulty: 'Foundations' },
  { title: 'Salary Band Classification', concept: 'CASE WHEN', difficulty: 'Intermediate' },
  { title: 'Top Customers by Revenue', concept: 'JOIN', difficulty: 'Intermediate' },
  { title: 'Customers With No Orders', concept: 'LEFT JOIN', difficulty: 'Intermediate' },
  { title: 'Monthly Revenue Trend', concept: 'EXTRACT', difficulty: 'Advanced' },
  { title: 'Average Order Value per City', concept: 'HAVING', difficulty: 'Intermediate' },
]

const HINT_LEVELS = [
  {
    level: 1,
    label: '1 of 3',
    text: 'Check which clause filters groups after AVG(salary) is computed rather than filtering individual employee rows.',
  },
  {
    level: 2,
    label: '2 of 3',
    text: 'Use GROUP BY department first, then place the aggregate condition inside HAVING instead of WHERE.',
  },
  {
    level: 3,
    label: '3 of 3',
    text: 'Keep ROUND(AVG(salary), 2) AS average_salary in SELECT and filter the grouped average with HAVING AVG(salary) > 65000.',
  },
]

const TRACE_NODES = [
  'judge',
  'classify_error',
  'pick_level',
  'generate_hint',
  'leak_guard',
  'respond',
]

export default function Landing() {
  const { theme, toggleTheme } = useTheme()
  const { isSignedIn } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [fixed, setFixed] = useState(false)
  const [hintLevel, setHintLevel] = useState(0)
  const [sandboxMode, setSandboxMode] = useState<'drop' | 'rollback'>('drop')
  const [diffFilter, setDiffFilter] = useState<'All' | 'Foundations' | 'Intermediate' | 'Advanced'>('All')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const visibleChallenges = REAL_CHALLENGES.filter(
    (c) => diffFilter === 'All' || c.difficulty === diffFilter
  )

  return (
    <div className="min-h-[100dvh] bg-canvas text-text-primary">
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />

      {/* 1. Floating Nav (condenses on scroll) */}
      <header
        className="sticky top-0 z-40 px-4 pt-3 transition-[padding] duration-[180ms]"
        style={{ paddingTop: scrolled ? '8px' : '14px' }}
      >
        <div
          className="mx-auto flex max-w-[1060px] items-center justify-between gap-2 rounded-full border border-border-strong bg-card px-3.5 transition-[height,box-shadow] duration-[180ms] sm:gap-4 sm:px-5"
          style={{
            height: scrolled ? '48px' : '54px',
            boxShadow: 'var(--xi-highlight), var(--xi-shadow-panel)',
          }}
        >
          <Link to="/" className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-[15px] font-medium text-text-primary">
            <Needle state="idle" size={22} />
            <span>SQL Compass</span>
          </Link>

          <nav aria-label="Primary navigation" className="flex shrink-0 items-center gap-2 sm:gap-5">
            <Link to="/dashboard" className="hidden text-[13px] whitespace-nowrap text-text-secondary hover:text-text-primary sm:inline">
              Challenges
            </Link>
            <Link to="/xray" className="hidden text-[13px] whitespace-nowrap text-text-secondary hover:text-text-primary sm:inline">
              X-ray
            </Link>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden cursor-pointer items-center gap-1.5 rounded border border-border-strong bg-subtle px-2 py-0.5 font-mono text-[13px] text-text-secondary hover:text-text-primary sm:inline-flex"
            >
              ⌘K
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border-strong text-text-secondary hover:text-text-primary"
            >
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            </button>
            <Link
              to={isSignedIn ? '/dashboard' : '/auth/register'}
              className="inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-full bg-cta px-3.5 text-[13px] font-semibold text-cta-fg transition-[background-color] duration-[120ms] hover:bg-cta-hover sm:px-4"
            >
              Start practising
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1180px] px-5">
        {/* 2. Hero with Query X-ray visible above the fold */}
        <section className="relative pt-12 pb-20 text-center sm:pt-16">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[520px]"
            style={{ background: 'var(--hero-glow)' }}
            aria-hidden="true"
          />
          <h1
            className="relative z-10 mx-auto max-w-[16ch]"
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '56px',
              fontWeight: 450,
              fontOpticalSizing: 'auto',
              letterSpacing: '-0.01em',
              lineHeight: 1.1,
            }}
          >
            See what your query does.
          </h1>
          <p
            className="relative z-10 mx-auto mt-4 max-w-[56ch] text-text-secondary"
            style={{ fontSize: '17px', lineHeight: 1.6 }}
          >
            Step through logical execution order on 39 real PostgreSQL challenges, with an AST-validated sandbox and progressive hints.
          </p>
          <div className="relative z-10 mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to={isSignedIn ? '/dashboard' : '/auth/register'}
              className="inline-flex h-10 items-center rounded-md bg-cta px-5 text-[15px] font-semibold text-cta-fg hover:bg-cta-hover"
            >
              Start practising
            </Link>
          </div>

          <div className="relative z-10 mt-12 text-left">
            <QueryXRay />
          </div>
        </section>

        {/* 3. Fix a broken query */}
        <section className="border-t border-border py-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '36px', fontWeight: 450, lineHeight: 1.12 }}>
                Fix a broken query.
              </h2>
              <p className="mt-2 max-w-[56ch] text-text-secondary" style={{ fontSize: '17px', lineHeight: 1.6 }}>
                Real challenge: Average Salary by Department. WHERE runs before GROUP BY, so aggregates fail until moved to HAVING.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Needle state={fixed ? 'correct' : 'wrong'} size={28} />
              <button
                type="button"
                onClick={() => setFixed((f) => !f)}
                className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-border-strong bg-card px-4 text-[13px] font-medium text-text-primary hover:bg-subtle"
              >
                <RotateCcw size={14} />
                <span>{fixed ? 'Break it again' : 'Apply fix'}</span>
              </button>
            </div>
          </div>

          <div
            className="overflow-hidden rounded-xl border border-border-strong bg-card"
            style={{ boxShadow: 'var(--xi-highlight), var(--xi-shadow-panel)' }}
          >
            <div
              className="border-b border-border px-5 py-4 font-mono"
              style={{ fontSize: '15px', lineHeight: 1.7, background: 'var(--xi-recessed)' }}
            >
              <div>
                <span style={{ color: 'var(--xi-kw)' }}>SELECT </span>
                department, <span style={{ color: 'var(--xi-fn)' }}>ROUND</span>(<span style={{ color: 'var(--xi-fn)' }}>AVG</span>(salary), <span style={{ color: 'var(--xi-num)' }}>2</span>) <span style={{ color: 'var(--xi-kw)' }}>AS </span>average_salary
              </div>
              <div><span style={{ color: 'var(--xi-kw)' }}>FROM </span>employees</div>
              {fixed ? (
                <>
                  <div><span style={{ color: 'var(--xi-kw)' }}>GROUP BY </span>department</div>
                  <div style={{ borderLeft: '3px solid var(--xi-accent)', background: 'var(--xi-accent-soft)', paddingLeft: '10px', marginLeft: '-10px' }}>
                    <span style={{ color: 'var(--xi-kw)' }}>HAVING </span><span style={{ color: 'var(--xi-fn)' }}>AVG</span>(salary) &gt; <span style={{ color: 'var(--xi-num)' }}>65000</span>;
                  </div>
                </>
              ) : (
                <>
                  <div style={{ borderLeft: '3px solid var(--xi-error)', background: 'var(--xi-error-soft)', paddingLeft: '10px', marginLeft: '-10px' }}>
                    <span style={{ color: 'var(--xi-kw)' }}>WHERE </span><span style={{ color: 'var(--xi-fn)' }}>AVG</span>(salary) &gt; <span style={{ color: 'var(--xi-num)' }}>65000</span>
                  </div>
                  <div><span style={{ color: 'var(--xi-kw)' }}>GROUP BY </span>department;</div>
                </>
              )}
            </div>
            <div className="px-5 py-3.5 text-[15px]" style={{ color: fixed ? 'var(--xi-accent)' : 'var(--xi-error)' }}>
              {fixed ? (
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 size={16} />
                  Aggregate evaluated after GROUP BY. Matches reference structure.
                </span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <ShieldAlert size={16} />
                  PostgreSQL error: aggregate functions are not allowed in WHERE.
                </span>
              )}
            </div>
          </div>
        </section>

        {/* 4. The tutor (real hintGraph.ts trace + 1-2-3 stepper) */}
        <section className="border-t border-border py-20">
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '36px', fontWeight: 450, lineHeight: 1.12 }}>
            The tutor.
          </h2>
          <p className="mt-2 max-w-[56ch] text-text-secondary" style={{ fontSize: '17px', lineHeight: 1.6 }}>
            Built on a real LangGraph workflow with leak checking. Every node below exists in backend/src/graphs/hintGraph.ts.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-2 font-mono text-[13px]">
            {TRACE_NODES.map((node, i) => (
              <div key={node} className="flex items-center gap-2">
                <span className="rounded-md border border-border-strong bg-card px-3 py-1.5 text-text-primary">
                  {node}
                </span>
                {i < TRACE_NODES.length - 1 && <span className="text-text-secondary">→</span>}
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-border-strong bg-card p-6" style={{ boxShadow: 'var(--xi-highlight), var(--xi-shadow-panel)' }}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2.5 text-[15px] font-medium">
                <Needle state="idle" size={22} />
                <span>Hint level</span>
              </div>
              <div className="flex gap-1.5">
                {HINT_LEVELS.map((h, i) => (
                  <button
                    key={h.level}
                    type="button"
                    onClick={() => setHintLevel(i)}
                    className="cursor-pointer rounded-md border px-3 py-1 font-mono text-[13px]"
                    style={{
                      borderColor: hintLevel === i ? 'var(--xi-accent)' : 'var(--xi-rule-strong)',
                      background: hintLevel === i ? 'var(--xi-accent-soft)' : 'transparent',
                      color: hintLevel === i ? 'var(--xi-accent)' : 'var(--xi-secondary)',
                    }}
                  >
                    {h.label}
                  </button>
                ))}
              </div>
            </div>
            <p className="border-l-2 border-brand pl-4 font-mono text-[15px] leading-[1.7] text-text-primary">
              {HINT_LEVELS[hintLevel].text}
            </p>
          </div>
        </section>

        {/* 5. Safe sandbox */}
        <section className="border-t border-border py-20">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '36px', fontWeight: 450, lineHeight: 1.12 }}>
                Safe sandbox.
              </h2>
              <p className="mt-2 max-w-[56ch] text-text-secondary" style={{ fontSize: '17px', lineHeight: 1.6 }}>
                AST validation blocks destructive statements. Write challenges run inside ephemeral rollback transactions.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSandboxMode('drop')}
                className="cursor-pointer rounded-md border px-3 py-1.5 text-[13px] font-medium"
                style={{
                  borderColor: sandboxMode === 'drop' ? 'var(--xi-error)' : 'var(--xi-rule-strong)',
                  background: sandboxMode === 'drop' ? 'var(--xi-error-soft)' : 'var(--xi-surface)',
                  color: sandboxMode === 'drop' ? 'var(--xi-error)' : 'var(--xi-secondary)',
                }}
              >
                Try DROP TABLE
              </button>
              <button
                type="button"
                onClick={() => setSandboxMode('rollback')}
                className="cursor-pointer rounded-md border px-3 py-1.5 text-[13px] font-medium"
                style={{
                  borderColor: sandboxMode === 'rollback' ? 'var(--xi-accent)' : 'var(--xi-rule-strong)',
                  background: sandboxMode === 'rollback' ? 'var(--xi-accent-soft)' : 'var(--xi-surface)',
                  color: sandboxMode === 'rollback' ? 'var(--xi-accent)' : 'var(--xi-secondary)',
                }}
              >
                BEGIN · UPDATE · ROLLBACK
              </button>
            </div>
          </div>

          <div
            className="rounded-xl border border-border-strong p-6 font-mono text-[15px] leading-[1.7]"
            style={{ background: 'var(--xi-recessed)', boxShadow: 'var(--xi-shadow-recessed)' }}
          >
            {sandboxMode === 'drop' ? (
              <>
                <div><span style={{ color: 'var(--xi-kw)' }}>SELECT </span><span style={{ color: 'var(--xi-fn)' }}>pg_sleep</span>(<span style={{ color: 'var(--xi-num)' }}>10</span>); <span style={{ color: 'var(--xi-kw)' }}>DROP TABLE </span>users;</div>
                <div className="mt-3 text-[13px]" style={{ color: 'var(--xi-error)' }}>
                  Refused by AST sanitizer: multi-statement execution and blocked function pg_sleep are not permitted.
                </div>
              </>
            ) : (
              <>
                <div><span style={{ color: 'var(--xi-kw)' }}>BEGIN</span>;</div>
                <div><span style={{ color: 'var(--xi-kw)' }}>UPDATE </span>orders <span style={{ color: 'var(--xi-kw)' }}>SET </span>status = <span style={{ color: 'var(--xi-str)' }}>'archived'</span> <span style={{ color: 'var(--xi-kw)' }}>WHERE </span>id = <span style={{ color: 'var(--xi-num)' }}>104</span> <span style={{ color: 'var(--xi-kw)' }}>RETURNING </span>id, status;</div>
                <div><span style={{ color: 'var(--xi-kw)' }}>ROLLBACK</span>;</div>
                <div className="mt-3 text-[13px]" style={{ color: 'var(--xi-accent)' }}>
                  RETURNING output inspected cleanly. Transaction rolled back so shared tables stay untouched.
                </div>
              </>
            )}
          </div>
        </section>

        {/* 6. Challenge map (real seeded titles) */}
        <section className="border-t border-border py-20">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '36px', fontWeight: 450, lineHeight: 1.12 }}>
                Challenge map.
              </h2>
              <p className="mt-2 text-text-secondary" style={{ fontSize: '17px', lineHeight: 1.6 }}>
                Showing a sample from the 39 seeded interview challenges.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['All', 'Foundations', 'Intermediate', 'Advanced'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDiffFilter(level)}
                  className="cursor-pointer rounded-md border px-3 py-1 text-[13px] font-medium"
                  style={{
                    borderColor: diffFilter === level ? 'var(--xi-accent)' : 'var(--xi-rule-strong)',
                    background: diffFilter === level ? 'var(--xi-accent-soft)' : 'var(--xi-surface)',
                    color: diffFilter === level ? 'var(--xi-accent)' : 'var(--xi-secondary)',
                  }}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visibleChallenges.map((c) => (
              <Link
                key={c.title}
                to="/dashboard"
                className="flex flex-col justify-between gap-2 rounded-lg border border-border bg-card p-4 transition-[border-color] duration-[120ms] hover:border-brand"
                style={{ boxShadow: 'var(--xi-highlight)' }}
              >
                <span className="text-[15px] font-medium text-text-primary">{c.title}</span>
                <div className="flex items-center justify-between font-mono text-[13px] text-text-secondary">
                  <span>{c.concept}</span>
                  <span>{c.difficulty}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 7. Close: empty editor with blinking cursor */}
        <section className="border-t border-border py-20 text-center">
          <div
            className="mx-auto max-w-[640px] rounded-xl border border-border-strong px-6 py-8 text-left font-mono text-[15px]"
            style={{ background: 'var(--xi-recessed)', boxShadow: 'var(--xi-shadow-recessed)' }}
          >
            <span style={{ color: 'var(--xi-kw)' }}>SELECT </span>
            <span className="cursor-blink inline-block h-[18px] w-[2px] align-middle" style={{ background: 'var(--xi-accent)' }} />
          </div>
          <div className="mt-7">
            <Link
              to={isSignedIn ? '/dashboard' : '/auth/register'}
              className="inline-flex h-11 items-center rounded-md bg-cta px-6 text-[15px] font-semibold text-cta-fg hover:bg-cta-hover"
            >
              Start practising
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 px-5 py-6 text-[13px] text-text-secondary">
          <div className="inline-flex items-center gap-2 font-medium text-text-primary">
            <Needle state="idle" size={18} />
            <span>SQL Compass</span>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-5">
            <Link to="/dashboard" className="hover:text-text-primary">Challenges</Link>
            <Link to="/profile" className="hover:text-text-primary">Progress</Link>
            <Link to="/xray" className="hover:text-text-primary">X-ray</Link>
            <Link to="/playground" className="hover:text-text-primary">Playground</Link>
            <a href="https://github.com/aradhyaxd-git/sql-compass" target="_blank" rel="noreferrer" className="hover:text-text-primary">GitHub</a>
            <Link to="/privacy" className="hover:text-text-primary">Privacy</Link>
            <Link to="/terms" className="hover:text-text-primary">Terms</Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
