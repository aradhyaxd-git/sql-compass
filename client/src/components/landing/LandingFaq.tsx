import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Minus } from 'lucide-react'
import { cn } from '@/lib/cn'

const EASE_OUT = [0.23, 1, 0.32, 1] as const

const FAQS = [
  {
    q: 'Does it run real PostgreSQL?',
    a: 'Yes. Queries execute in an isolated PostgreSQL 16 sandbox with a 5-second timeout, 500-row cap, and a 2 MB response budget.',
  },
  {
    q: 'Do hints give away the answer?',
    a: 'No. The LangGraph tutor classifies your error first, steps through levels 1 to 3, and passes every draft through a leak guard before showing it.',
  },
  {
    q: 'Can I connect SQL Compass to Claude Code or Cursor?',
    a: 'Yes. The built-in MCP server exposes 5 tools so your editor can list challenges, inspect schemas, run queries, evaluate solutions, and request hints.',
  },
  {
    q: 'Are write queries safe to practice?',
    a: 'Write exercises run inside ephemeral transactions that roll back cleanly, keeping the shared sandbox dataset intact.',
  },
  {
    q: 'Do I need to install PostgreSQL locally?',
    a: 'No local database setup is required. Open a challenge in your browser and start writing SQL immediately.',
  },
]

export default function LandingFaq() {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <section id="faq" className="border-b border-border bg-canvas px-5 py-24">
      <div className="mx-auto grid max-w-[1160px] grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="font-serif text-[clamp(2rem,3.2vw,2.6rem)] leading-[1.08] font-normal tracking-[-0.02em] text-text-primary">
            Questions
          </h2>
          <p className="mt-2 text-[16px] leading-[1.6] text-text-secondary">
            How the sandbox, tutor, and MCP tools work.
          </p>
        </div>

        <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card lg:col-span-8">
          {FAQS.map((item, i) => {
            const open = openFaq === i
            return (
              <div
                key={item.q}
                className={cn(
                  'border-l-2 transition-colors duration-200',
                  open ? 'border-l-brand bg-subtle/45' : 'border-l-transparent'
                )}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : i)}
                  aria-expanded={open}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-subtle/50 focus-visible:-outline-offset-2"
                >
                  <span className="font-sans text-[15px] font-medium tracking-[-0.01em] text-text-primary">
                    {item.q}
                  </span>
                  <motion.span
                    animate={{ rotate: open ? 180 : 0 }}
                    transition={{ duration: 0.18, ease: EASE_OUT }}
                    className={cn(
                      'shrink-0 transition-colors duration-200',
                      open ? 'text-brand' : 'text-text-muted'
                    )}
                  >
                    {open ? <Minus size={16} /> : <Plus size={16} />}
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: EASE_OUT }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-[64ch] px-5 pb-4.5 font-sans text-[14.5px] leading-[1.65] text-text-secondary">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
