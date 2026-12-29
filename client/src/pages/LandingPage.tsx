import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, ShieldAlert, ShieldCheck, ArrowDownRight, Terminal, Database } from 'lucide-react'
import LandingNav from '@/components/landing/LandingNav'
import HeroSection from '@/components/landing/HeroSection'
import Footer from '@/components/layout/Footer'
import { useAuth } from '@/context/AuthContext'

const TOPICS = [
  { name: 'Basic queries', level: 'Foundations' },
  { name: 'Aggregations', level: 'Foundations' },
  { name: 'Multi-table joins', level: 'Intermediate' },
  { name: 'Subqueries & CTEs', level: 'Intermediate' },
  { name: 'Set operations', level: 'Intermediate' },
  { name: 'Window functions', level: 'Advanced' },
  { name: 'DML with RETURNING', level: 'Advanced' },
]

export default function Landing() {
  const { isSignedIn } = useAuth()
  const [safeMode, setSafeMode] = useState<'safe' | 'blocked'>('safe')

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <LandingNav />

      <main className="flex-1">
        <HeroSection />

        {/* Playfield-inspired 2×2 Interactive Feature Vignette Grid */}
        <section id="how-it-works" className="border-t border-border bg-subtle/40 px-6 py-20">
          <div className="mx-auto max-w-[1040px]">
            <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-border bg-card md:grid-cols-2">
              {/* Vignette 1: Live AST Sanitizer Toggle */}
              <div className="flex flex-col justify-between border-b border-border p-8 md:border-r">
                <div className="vignette-card mb-7 rounded-xl border border-border bg-canvas p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary">
                      <Terminal size={13} className="text-brand" />
                      AST sanitizer
                    </span>
                    <div className="inline-flex rounded-md bg-subtle p-0.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setSafeMode('safe')}
                        className={`cursor-pointer rounded px-2 py-0.5 transition-[background-color,color] duration-[120ms] ${
                          safeMode === 'safe' ? 'bg-card font-medium text-text-primary shadow-sm' : 'text-text-muted'
                        }`}
                      >
                        Valid
                      </button>
                      <button
                        type="button"
                        onClick={() => setSafeMode('blocked')}
                        className={`cursor-pointer rounded px-2 py-0.5 transition-[background-color,color] duration-[120ms] ${
                          safeMode === 'blocked' ? 'bg-card font-medium text-text-primary shadow-sm' : 'text-text-muted'
                        }`}
                      >
                        Blocked
                      </button>
                    </div>
                  </div>
                  <div className="rounded-lg border border-border bg-subtle px-3 py-2.5 font-mono text-xs text-text-primary">
                    {safeMode === 'safe'
                      ? 'SELECT id, email FROM users LIMIT 10;'
                      : 'SELECT pg_sleep(10); DROP TABLE users;'}
                  </div>
                  <div
                    className={`mt-3 inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${
                      safeMode === 'safe' ? 'bg-online-bg text-online' : 'bg-danger-bg text-danger'
                    }`}
                  >
                    {safeMode === 'safe' ? (
                      <>
                        <ShieldCheck size={13} />
                        <span>Single SELECT permitted</span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert size={13} />
                        <span>Rejected before execution</span>
                      </>
                    )}
                  </div>
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-text-primary">Hardened sandbox.</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-text-muted">
                    Every query is parsed via AST before touching PostgreSQL, enforcing single statements, timeouts, and system-table denylists.
                  </p>
                </div>
              </div>

              {/* Vignette 2: Agentic Hint Graph (Playfield Workflows nod) */}
              <div className="flex flex-col justify-between border-b border-border p-8">
                <div className="mb-7 flex flex-col items-center justify-center gap-2 rounded-xl border border-border bg-subtle/40 p-5 text-xs">
                  <div className="vignette-card rounded-lg border border-border bg-card px-4 py-2 font-medium text-text-primary">
                    Classify mistake
                  </div>
                  <ArrowDownRight size={14} className="text-text-subtle" />
                  <div className="vignette-card rounded-lg border border-brand-border bg-brand-light px-4 py-2 font-medium text-brand">
                    Progressive hint (1 to 3)
                  </div>
                  <ArrowDownRight size={14} className="text-text-subtle" />
                  <div className="flex flex-wrap justify-center gap-2">
                    <span className="vignette-card rounded-lg border border-border bg-card px-3 py-1.5 font-medium text-text-secondary">
                      Leak check
                    </span>
                    <span className="vignette-card rounded-lg border border-border bg-card px-3 py-1.5 font-medium text-text-secondary">
                      Cached by hash
                    </span>
                  </div>
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-text-primary">Agentic hint tutor.</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-text-muted">
                    LangGraph classifies errors and delivers three progressive hint levels with solution-leak checks so you learn instead of copying.
                  </p>
                </div>
              </div>

              {/* Vignette 3: Ephemeral Rollback Transactions */}
              <div className="flex flex-col justify-between border-b border-border p-8 md:border-r md:border-b-0">
                <div className="vignette-card mb-7 rounded-xl border border-border bg-canvas p-4 text-xs">
                  <div className="mb-2 flex items-center gap-2 font-medium text-text-primary">
                    <Database size={14} className="text-brand" />
                    <span>Ephemeral write transaction</span>
                  </div>
                  <div className="space-y-1.5 font-mono text-text-secondary">
                    <div className="flex justify-between rounded bg-subtle px-2.5 py-1.5">
                      <span>BEGIN</span>
                      <span className="text-online">isolated</span>
                    </div>
                    <div className="flex justify-between rounded bg-subtle px-2.5 py-1.5">
                      <span>UPDATE ... RETURNING *</span>
                      <span className="text-text-primary">2 rows</span>
                    </div>
                    <div className="flex justify-between rounded bg-subtle px-2.5 py-1.5">
                      <span>ROLLBACK</span>
                      <span className="text-online">clean state</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-text-primary">Safe DML &amp; DDL practice.</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-text-muted">
                    Run INSERT, UPDATE, DELETE, and CREATE statements inside rollback transactions and inspect RETURNING output without mutating shared data.
                  </p>
                </div>
              </div>

              {/* Vignette 4: Deterministic Reference Judge (Playfield Checks nod) */}
              <div className="flex flex-col justify-between p-8">
                <div className="vignette-card mb-7 rounded-xl border border-border bg-canvas p-4 text-xs">
                  <div className="space-y-2 text-text-secondary">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-online" />
                      <span>Type-preserving value normalization</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-online" />
                      <span>Ordered or multiset row comparison</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-online" />
                      <span>500-row / 2 MB safety budget</span>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                    <span className="font-medium text-text-primary">Ready to check</span>
                    <span className="rounded-md bg-cta px-2.5 py-1 font-mono text-xs text-cta-fg">
                      Run ⌘↵
                    </span>
                  </div>
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-text-primary">Deterministic judge.</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-text-muted">
                    Every submission is verified against the reference result — never guessed by an LLM — with instant feedback on every attempt.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Clean Granola-inspired topic list */}
        <section className="border-t border-border bg-canvas px-6 py-20">
          <div className="mx-auto max-w-[1040px]">
            <div className="mb-8 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-[28px] font-semibold tracking-[-0.03em] text-text-primary">
                39 challenges across 7 topics.
              </h2>
              <Link
                to="/dashboard"
                className="text-[13px] font-medium text-brand hover:underline"
              >
                View full index
              </Link>
            </div>

            <div className="divide-y divide-border border-y border-border">
              {TOPICS.map((t) => (
                <div key={t.name} className="flex items-center justify-between py-3.5 text-sm">
                  <span className="font-medium text-text-primary">{t.name}</span>
                  <span className="rounded bg-subtle px-2.5 py-0.5 text-xs font-medium text-text-muted">
                    {t.level}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Punchy Playfield-style closing CTA */}
        <section className="border-t border-border bg-canvas px-6 py-24 text-center">
          <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold tracking-[-0.035em] text-text-primary">
            Which query will you solve first?
          </h2>
          <div className="mt-7 flex justify-center">
            <Link
              to={isSignedIn ? '/dashboard' : '/auth/register'}
              className="inline-flex h-11 items-center rounded-lg bg-cta px-6 text-[14px] font-medium text-cta-fg transition-[background-color,transform] duration-[120ms] hover:bg-cta-hover active:scale-[0.98]"
            >
              Start practising
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
