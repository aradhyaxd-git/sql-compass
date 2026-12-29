import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Layers, Filter, GitMerge, Sigma } from 'lucide-react'
import BranchedMenu, { type BranchedMenuItem } from '@/components/ui/BranchedMenu'
import { cn } from '@/lib/cn'

const EASE_OUT = [0.22, 1, 0.36, 1] as const

const PROBLEMS = [
  { id: '001', title: 'List All Employees', topic: 'SELECT', group: 'basics', difficulty: 'easy' as const },
  { id: '002', title: 'Find High Earners', topic: 'WHERE', group: 'basics', difficulty: 'easy' as const },
  { id: '003', title: 'Department Headcount', topic: 'GROUP BY', group: 'agg', difficulty: 'easy' as const },
  { id: '004', title: 'Most Recent Hires', topic: 'LIMIT', group: 'basics', difficulty: 'easy' as const },
  { id: '005', title: 'Employees Without Managers', topic: 'IS NULL', group: 'basics', difficulty: 'easy' as const },
  { id: '006', title: 'Average Salary by Department', topic: 'HAVING', group: 'agg', difficulty: 'medium' as const },
  { id: '007', title: 'Salary Band Classification', topic: 'CASE WHEN', group: 'agg', difficulty: 'medium' as const },
  { id: '008', title: 'Top Customers by Revenue', topic: 'JOIN', group: 'joins', difficulty: 'medium' as const },
  { id: '009', title: 'Customers With No Orders', topic: 'LEFT JOIN', group: 'joins', difficulty: 'medium' as const },
  { id: '010', title: 'Average Order Value per City', topic: 'HAVING', group: 'agg', difficulty: 'medium' as const },
  { id: '011', title: 'Second Highest Salary', topic: 'Subquery', group: 'joins', difficulty: 'hard' as const },
  { id: '012', title: 'Monthly Revenue Trend', topic: 'EXTRACT', group: 'agg', difficulty: 'hard' as const },
]

const MENU_ITEMS: BranchedMenuItem[] = [
  {
    label: 'Difficulty',
    children: [
      { value: 'all', label: 'All levels', icon: <Layers size={14} /> },
      { value: 'easy', label: 'Easy', icon: <Filter size={14} /> },
      { value: 'medium', label: 'Medium', icon: <Sigma size={14} /> },
      { value: 'hard', label: 'Hard', icon: <GitMerge size={14} /> },
    ],
  },
  {
    label: 'Topic track',
    children: [
      { value: 'topic:basics', label: 'SELECT & WHERE' },
      { value: 'topic:joins', label: 'JOIN & Subqueries' },
      { value: 'topic:agg', label: 'GROUP BY & HAVING' },
    ],
  },
]

export default function LandingProblems() {
  const [filter, setFilter] = useState<string>('all')

  const filteredProblems = PROBLEMS.filter((p) => {
    if (filter === 'all') return true
    if (filter.startsWith('topic:')) return p.group === filter.slice(6)
    return p.difficulty === filter
  })

  return (
    <section id="problems" className="border-b border-border bg-canvas px-5 py-24 sm:py-28">
      <div className="mx-auto max-w-[1160px]">
        <div className="mb-10 max-w-[58ch]">
          <h2 className="font-serif text-[clamp(2rem,3.6vw,3rem)] leading-[1.08] font-normal tracking-[-0.02em] text-text-primary">
            Practice real SQL problems
          </h2>
          <p className="mt-2.5 text-[16px] leading-[1.6] text-text-secondary">
            Browse by difficulty or topic track, then jump straight into the PostgreSQL 16 editor.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Interactive BranchedMenu sidebar */}
          <div className="lg:col-span-3">
            <BranchedMenu
              items={MENU_ITEMS}
              value={filter}
              defaultOpen={[0, 1]}
              onSelect={(val) => setFilter(val)}
              width={260}
              rowHeight={34}
              indent={34}
              trunk={12}
              radius={9}
              drawDuration={360}
              foldDuration={260}
            />
          </div>

          {/* Crisp problem table */}
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] lg:col-span-9">
            <div className="flex items-center justify-between border-b border-border bg-subtle/60 px-5 py-2.5 font-mono text-[11px] font-medium tracking-[0.04em] text-text-muted uppercase">
              <div className="flex items-center gap-4">
                <span className="w-8">#</span>
                <span>Challenge</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="hidden w-24 text-right sm:inline">Clause</span>
                <span className="w-16 text-right">Level</span>
                <span className="w-3.5" aria-hidden="true" />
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
                    transition={{ duration: 0.18, ease: EASE_OUT }}
                  >
                    <Link
                      to="/dashboard"
                      className="group relative flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-subtle/70 focus-visible:-outline-offset-2"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-[2px] origin-center scale-y-0 bg-brand transition-transform duration-200 ease-out group-hover:scale-y-100 group-focus-visible:scale-y-100"
                      />
                      <div className="flex min-w-0 items-center gap-4">
                        <span className="w-8 font-mono text-xs text-text-muted tabular-nums">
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
                          className="w-3.5 -translate-x-1 text-brand opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0 group-hover:opacity-100"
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
                className="btn-sheen group inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium text-brand transition-colors hover:bg-brand-muted"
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
      </div>
    </section>
  )
}
