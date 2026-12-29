import LandingNav from '@/components/landing/LandingNav'
import HeroSection from '@/components/landing/HeroSection'
import Footer from '@/components/layout/Footer'

const STEPS = [
  {
    title: '1. Write and run',
    desc: 'Queries execute in a single-statement, AST-validated PostgreSQL sandbox. Write and DDL challenges run inside rollback transactions.',
  },
  {
    title: '2. Compare the output',
    desc: 'A deterministic judge normalizes values and checks column names, row counts, and ordered or unordered result sets.',
  },
  {
    title: '3. Ask for a hint',
    desc: 'Three progressive hint levels (1 of 3 to 3 of 3) nudge you toward the concept without handing over the query.',
  },
]

const TOPICS = [
  { name: 'Basic queries', level: 'Foundations' },
  { name: 'Aggregations', level: 'Foundations' },
  { name: 'Multi-table joins', level: 'Intermediate' },
  { name: 'Subqueries and CTEs', level: 'Intermediate' },
  { name: 'Set operations', level: 'Intermediate' },
  { name: 'Window functions', level: 'Advanced' },
  { name: 'DML with RETURNING', level: 'Advanced' },
]

export default function Landing() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <LandingNav />

      <main className="flex-1">
        <HeroSection />

        {/* How a solve works */}
        <section className="border-b border-border bg-canvas">
          <div className="mx-auto max-w-[1200px] px-6 py-16">
            <h2 className="mb-8 text-[22px] font-semibold tracking-[-0.02em] text-text-primary">
              How a solve works
            </h2>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {STEPS.map((step) => (
                <div key={step.title} className="border-t border-border pt-4">
                  <h3 className="mb-2 text-sm font-semibold text-text-primary">{step.title}</h3>
                  <p className="text-[13px] leading-relaxed text-text-secondary">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Real challenge index */}
        <section className="bg-card">
          <div className="mx-auto max-w-[1200px] px-6 py-16">
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-text-primary">
                Challenge index
              </h2>
              <span className="font-mono text-[13px] text-text-muted">39 challenges</span>
            </div>

            <div className="grid grid-cols-1 border-t border-border md:grid-cols-2">
              {TOPICS.map((topic, idx) => (
                <div
                  key={topic.name}
                  className={`flex items-center justify-between border-b border-border px-4 py-3.5 text-sm ${
                    idx % 2 === 0 ? 'md:border-r' : ''
                  }`}
                >
                  <span className="font-medium text-text-primary">{topic.name}</span>
                  <span className="text-xs text-text-muted">{topic.level}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
