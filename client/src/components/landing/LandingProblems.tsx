import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/cn'

const SPRING = { type: 'spring' as const, stiffness: 420, damping: 32, mass: 0.7 }
const EASE_OUT = [0.23, 1, 0.32, 1] as const

const PROBLEMS = [
  { id: '001', title: 'List All Employees', topic: 'SELECT', difficulty: 'easy' as const },
  { id: '002', title: 'Find High Earners', topic: 'WHERE', difficulty: 'easy' as const },
  { id: '003', title: 'Department Headcount', topic: 'GROUP BY', difficulty: 'easy' as const },
  { id: '004', title: 'Most Recent Hires', topic: 'LIMIT', difficulty: 'easy' as const },
  { id: '005', title: 'Employees Without Managers', topic: 'IS NULL', difficulty: 'easy' as const },
  { id: '006', title: 'Average Salary by Department', topic: 'HAVING', difficulty: 'medium' as const },
  { id: '007', title: 'Salary Band Classification', topic: 'CASE WHEN', difficulty: 'medium' as const },
  { id: '008', title: 'Top Customers by Revenue', topic: 'JOIN', difficulty: 'medium' as const },
  { id: '009', title: 'Customers With No Orders', topic: 'LEFT JOIN', difficulty: 'medium' as const },
  { id: '010', title: 'Average Order Value per City', topic: 'HAVING', difficulty: 'medium' as const },
  { id: '011', title: 'Second Highest Salary', topic: 'Subquery', difficulty: 'hard' as const },
  { id: '012', title: 'Monthly Revenue Trend', topic: 'EXTRACT', difficulty: 'hard' as const },
]

export default function LandingProblems() {
  const [filter, setFilter] = useState<'all' | 'easy' | 'medium' | 'hard'>('all')
  const filteredProblems = PROBLEMS.filter((p) => filter === 'all' || p.difficulty === filter)

  return (
    <section id="problems" className="border-b border-border bg-card/50 px-5 py-24">
      <div className="mx-auto max-w-[1160px]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-[clamp(2rem,3.6vw,3rem)] leading-[1.08] font-normal tracking-[-0.02em] text-text-primary">
              Practice real SQL problems
            </h2>
            <p className="mt-2 text-[16px] text-text-secondary">
              Filter by difficulty or jump straight into the workspace.
            </p>
          </div>

          <div className="relative flex gap-1 border-b border-border pb-1">
            {(['all', 'easy', 'medium', 'hard'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setFilter(lvl)}
                className={cn(
                  'relative cursor-pointer px-3 py-1.5 text-xs font-medium capitalize transition-colors',
                  filter === lvl ? 'text-brand' : 'text-text-secondary hover:text-text-primary'
                )}
              >
                {lvl}
                {filter === lvl && (
                  <motion.span
                    layoutId="problem-tab-underline"
                    transition={SPRING}
                    className="absolute inset-x-0 -bottom-1 h-[2px] bg-brand"
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
          <div className="flex items-center justify-between gap-4 border-b border-border bg-subtle/60 px-5 py-2.5 font-mono text-[11px] font-medium tracking-[0.04em] text-text-muted uppercase">
            <div className="flex min-w-0 items-center gap-4">
              <span className="w-8 shrink-0 tabular-nums">#</span>
              <span>Challenge</span>
            </div>
            <div className="flex shrink-0 items-center gap-4">
              <span className="hidden w-24 text-right sm:inline">Clause</span>
              <span className="w-16 text-right">Level</span>
              <span aria-hidden="true" className="w-3.5 shrink-0" />
            </div>
          </div>
          <div className="divide-y divide-border">
            <AnimatePresence mode="popLayout">
              {filteredProblems.map((p) => (
                <motion.div
                  key={p.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.14, ease: EASE_OUT }}
                >
                  <Link
                    to="/dashboard"
                    className="group relative flex items-center justify-between gap-4 px-5 py-3.5 transition-colors duration-150 hover:bg-subtle/70 focus-visible:-outline-offset-2"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-[2px] origin-center scale-y-0 bg-brand transition-transform duration-200 ease-out group-hover:scale-y-100 group-focus-visible:scale-y-100"
                    />
                    <div className="flex min-w-0 items-center gap-4">
                      <span className="w-8 shrink-0 font-mono text-xs text-text-muted tabular-nums">
                        {p.id}
                      </span>
                      <span className="truncate text-[14.5px] font-medium text-text-primary transition-colors group-hover:text-brand">
                        {p.title}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-4">
                      <span className="hidden w-24 text-right font-mono text-xs text-text-muted sm:inline">
                        {p.topic}
                      </span>
                      <span
                        className={cn(
                          'w-16 text-right font-mono text-xs capitalize',
                          p.difficulty === 'easy'
                            ? 'text-online'
                            : p.difficulty === 'medium'
                              ? 'text-warning'
                              : 'text-danger'
                        )}
                      >
                        {p.difficulty}
                      </span>
                      <ArrowRight
                        size={14}
                        className="w-3.5 shrink-0 -translate-x-1 text-brand opacity-0 transition-[opacity,transform] duration-150 group-hover:translate-x-0 group-hover:opacity-100"
                      />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div className="flex items-center justify-between border-t border-border bg-subtle/60 px-5 py-3 text-xs text-text-secondary">
            <span className="font-mono tabular-nums">
              {filteredProblems.length} shown of 39 total
            </span>
            <Link
              to="/dashboard"
              className="btn-sheen group -mr-2.5 inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium text-brand transition-colors hover:bg-brand-muted"
            >
              <span>Open full problem bank</span>
              <ArrowRight
                size={13}
                className="transition-transform duration-150 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
