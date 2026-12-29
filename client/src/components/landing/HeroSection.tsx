import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Play, CheckCircle2 } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { useAuth } from '@/context/AuthContext'
import GradientASCII from '@/components/ui/GradientASCII'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'

const SAMPLE_QUERY = `SELECT date_trunc('quarter', order_date) AS quarter,
  SUM(total_amount) AS revenue
FROM orders
GROUP BY 1
ORDER BY 1;`

const SAMPLE_ROWS = [
  { quarter: '2024-Q1', revenue: '142.8k' },
  { quarter: '2024-Q2', revenue: '189.2k' },
  { quarter: '2024-Q3', revenue: '203.8k' },
]

export default function HeroSection() {
  const { theme } = useTheme()
  const { isSignedIn } = useAuth()
  const [query, setQuery] = useState(SAMPLE_QUERY)
  const [ran, setRan] = useState(true)

  const handlePreviewRun = () => {
    setRan(false)
    setTimeout(() => setRan(true), 120)
  }

  return (
    <section className="relative overflow-hidden border-b border-border bg-card">
      {/* Subtle single-teal ASCII horizon texture behind the hero only */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <GradientASCII
          lightMode={theme === 'light'}
          colors={
            theme === 'light'
              ? ['#f0fdfa', '#99f6e4', '#14b8a6', '#0f766e']
              : ['#042f2e', '#0f766e', '#14b8a6', '#5eead4']
          }
          shape="horizon"
          characters=" =+xX"
          cellSize={20}
          density={0.45}
          glyphOpacity={theme === 'light' ? 0.2 : 0.24}
          gradientOpacity={theme === 'light' ? 0.16 : 0.2}
          glow={0}
          grain={0}
          flicker={0.05}
          flow={0.25}
          speed={0.18}
          mouseInteraction={false}
          clickEffect="none"
          intro={false}
        />
      </div>

      <div className="relative z-10 mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 px-6 py-16 lg:grid-cols-[1fr_1.12fr] lg:py-24">
        <div>
          <h1 className="mb-4 max-w-[16ch] text-[34px] leading-[1.12] font-bold tracking-[-0.03em] text-text-primary">
            Practice SQL against real PostgreSQL.
          </h1>
          <p className="mb-7 max-w-[44ch] text-base leading-relaxed text-text-secondary">
            39 interview challenges across 7 topics. Write queries in an AST-validated sandbox, compare output against the expected result, and ask for 3-level hints without spoiling the answer.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={isSignedIn ? '/dashboard' : '/auth/register'}
              className="inline-flex h-10 items-center rounded-md border border-brand bg-brand px-5 text-sm font-semibold text-brand-on transition-[background-color,border-color,transform] duration-[120ms] hover:bg-brand-hover hover:border-brand-hover active:scale-[0.98]"
            >
              Start practising
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex h-10 items-center rounded-md border border-border-strong bg-card px-4 text-sm font-medium text-text-primary transition-[background-color] duration-[120ms] hover:bg-subtle"
            >
              Browse challenges
            </Link>
          </div>
        </div>

        {/* Real challenge preview */}
        <div className="overflow-hidden rounded-lg border border-border-strong bg-card">
          <div className="flex items-center justify-between border-b border-border bg-subtle px-4 py-2.5 text-xs">
            <span className="font-medium text-text-primary">
              Sample preview: Quarterly revenue
            </span>
            <button
              type="button"
              onClick={handlePreviewRun}
              className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded border border-border-strong bg-card px-2.5 text-xs font-medium text-text-primary transition-[background-color] duration-[120ms] hover:bg-elevated"
            >
              <Play size={11} fill="currentColor" />
              <span>Run sample</span>
            </button>
          </div>

          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            rows={5}
            spellCheck={false}
            aria-label="Sample SQL query"
            className="block w-full resize-none border-b border-border bg-canvas px-4 py-3 font-mono text-[13px] leading-relaxed text-text-primary outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
          />

          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="font-mono">quarter</TableHead>
                <TableHead className="font-mono">revenue</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {SAMPLE_ROWS.map((row) => (
                <TableRow key={row.quarter}>
                  <TableCell className="font-mono text-xs text-text-primary">{row.quarter}</TableCell>
                  <TableCell className="font-mono text-xs text-text-secondary">{row.revenue}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex items-center justify-between border-t border-border bg-online-bg px-4 py-2 text-xs text-online">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <CheckCircle2 size={13} />
              {ran ? 'Matches sample output (3 rows)' : 'Running sample…'}
            </span>
            <span className="font-mono text-xs">Static preview</span>
          </div>
        </div>
      </div>
    </section>
  )
}
