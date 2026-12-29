import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Sun, Moon, ArrowLeft } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Badge from '@/components/ui/Badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import Pagination from '@/components/ui/Pagination'
import LatticeLoader from '@/components/ui/LatticeLoader'
import Needle, { type NeedleState } from '@/components/mascot/Needle'

const TRACE_NODES = [
  'judge',
  'classify_error',
  'pick_level',
  'generate_hint',
  'leak_guard',
  'respond',
]

export default function Playground() {
  const { theme, toggleTheme } = useTheme()
  const [needleState, setNeedleState] = useState<NeedleState>('idle')
  const [tab, setTab] = useState('components')
  const [page, setPage] = useState(1)

  useEffect(() => {
    const id = 'warm-instrument-fonts'
    if (!document.getElementById(id)) {
      const link = document.createElement('link')
      link.id = id
      link.rel = 'stylesheet'
      link.href =
        'https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600&family=Geist:wght@400;500;600&family=Source+Serif+4:opsz,wght@8..60,400..500&display=swap'
      document.head.appendChild(link)
    }
  }, [])

  return (
    <div
      className="min-h-[100dvh] bg-canvas text-text-primary"
      style={{
        fontFamily: "'Geist', -apple-system, BlinkMacSystemFont, sans-serif",
        fontSize: '15px',
      }}
    >
      <div className="mx-auto max-w-[1160px] px-5 py-8 sm:py-12">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              aria-label="Back to home"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border-strong text-text-primary hover:bg-subtle"
            >
              <ArrowLeft size={16} />
            </Link>
            <Needle state={needleState} size={24} />
            <span style={{ fontSize: '15px', fontWeight: 500 }}>SQL Compass · Design System Playground</span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/xray"
              className="inline-flex h-9 items-center rounded-md border border-border-strong bg-card px-3 text-[13px] font-medium text-text-primary hover:bg-subtle"
            >
              Open X-ray
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-border-strong bg-card px-3 text-[13px] font-medium text-text-primary hover:bg-subtle"
            >
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
              <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
            </button>
          </div>
        </div>

        <header className="mb-10">
          <h1
            style={{
              fontFamily: "'Source Serif 4', Georgia, serif",
              fontSize: '56px',
              fontWeight: 450,
              fontOpticalSizing: 'auto',
              letterSpacing: '-0.01em',
              lineHeight: 1.1,
            }}
          >
            Warm Instrument.
          </h1>
          <p className="mt-3 max-w-[60ch] text-text-secondary" style={{ fontSize: '17px', lineHeight: 1.6 }}>
            Living reference for SQL Compass tokens, the 5-size type scale (56 / 24 / 17 / 15 / 13), Needle states, LangGraph trace nodes, and UI primitives.
          </p>
        </header>

        <Tabs value={tab} onValueChange={setTab} variant="underline" className="gap-8">
          <TabsList aria-label="Playground sections">
            <TabsTrigger value="components">Components &amp; states</TabsTrigger>
            <TabsTrigger value="typography">Type scale</TabsTrigger>
            <TabsTrigger value="needle">Needle &amp; trace</TabsTrigger>
          </TabsList>

          <TabsContent value="components" className="flex flex-col gap-10">
            {/* Buttons */}
            <section className="rounded-xl border border-border bg-card p-6">
              <h2 className="mb-4 font-medium" style={{ fontSize: '24px' }}>Buttons</h2>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary">Run query</Button>
                <Button variant="secondary">Format</Button>
                <Button variant="outline">Reset</Button>
                <Button variant="ghost">Cancel</Button>
                <Button variant="danger">Delete</Button>
                <Button variant="primary" loading>Running</Button>
                <Button variant="outline" disabled>Disabled</Button>
              </div>
            </section>

            {/* Inputs & Badges */}
            <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-border bg-card p-6 flex flex-col gap-4">
                <h2 className="font-medium" style={{ fontSize: '24px' }}>Inputs</h2>
                <Input label="Email address" placeholder="you@example.com" />
                <Input label="Verification code" inputMode="numeric" placeholder="000 000" error="Enter all 6 digits." />
                <Input label="Read-only" value="PostgreSQL AST sandbox" disabled />
              </div>

              <div className="rounded-xl border border-border bg-card p-6 flex flex-col gap-4">
                <h2 className="font-medium" style={{ fontSize: '24px' }}>Badges &amp; loader</h2>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="brand">GROUP BY</Badge>
                  <Badge variant="success">Foundations</Badge>
                  <Badge variant="warning">Intermediate</Badge>
                  <Badge variant="danger">Advanced</Badge>
                  <Badge variant="neutral">NULL</Badge>
                </div>
                <div className="mt-2 flex flex-col gap-3 border-t border-border pt-4">
                  <LatticeLoader status="working" label="Running query" fontSize={13} />
                  <LatticeLoader status="done" label="Running query" doneLabel="Verified" fontSize={13} showTimer={false} />
                  <LatticeLoader status="error" label="Running query" errorLabel="Query failed" fontSize={13} showTimer={false} />
                </div>
              </div>
            </section>

            {/* Table & Pagination */}
            <section className="rounded-xl border border-border bg-card p-6">
              <h2 className="mb-4 font-medium" style={{ fontSize: '24px' }}>Table &amp; pagination</h2>
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>#</TableHead>
                    <TableHead>Challenge</TableHead>
                    <TableHead>Difficulty</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-mono text-text-muted">004</TableCell>
                    <TableCell className="font-medium">Average Salary by Department</TableCell>
                    <TableCell><Badge variant="warning">Intermediate</Badge></TableCell>
                    <TableCell className="text-right text-online">Solved</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-mono text-text-muted">009</TableCell>
                    <TableCell className="font-medium">Top Customers by Revenue</TableCell>
                    <TableCell><Badge variant="warning">Intermediate</Badge></TableCell>
                    <TableCell className="text-right text-text-muted">Unsolved</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
              <div className="mt-4">
                <Pagination page={page} pageCount={4} total={39} pageSize={12} onPageChange={setPage} />
              </div>
            </section>
          </TabsContent>

          <TabsContent value="typography" className="rounded-xl border border-border bg-card p-6 flex flex-col gap-5">
            <div className="flex items-baseline justify-between gap-4 border-b border-border pb-4">
              <span style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: '56px', fontWeight: 450, lineHeight: 1.1, letterSpacing: '-0.01em' }}>
                See what your query does.
              </span>
              <span className="font-mono text-text-muted" style={{ fontSize: '13px' }}>56px</span>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-border pb-4">
              <span style={{ fontSize: '24px', fontWeight: 500 }}>Top Customers by Revenue</span>
              <span className="font-mono text-text-muted" style={{ fontSize: '13px' }}>24px</span>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-border pb-4">
              <span className="text-text-secondary" style={{ fontSize: '17px', lineHeight: 1.6 }}>
                Step through logical execution order clause by clause with clear syntax highlighting.
              </span>
              <span className="font-mono text-text-muted" style={{ fontSize: '13px' }}>17px</span>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-border pb-4">
              <span className="font-mono" style={{ fontSize: '15px', lineHeight: 1.7 }}>
                SELECT c.name, SUM(o.total_amount) FROM customers c;
              </span>
              <span className="font-mono text-text-muted" style={{ fontSize: '13px' }}>15px</span>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-text-secondary" style={{ fontSize: '13px' }}>
                Stage tabs, table headers, keycaps, and meta copy stay at 13px minimum.
              </span>
              <span className="font-mono text-text-muted" style={{ fontSize: '13px' }}>13px</span>
            </div>
          </TabsContent>

          <TabsContent value="needle" className="flex flex-col gap-6">
            <section className="rounded-xl border border-border bg-card p-6">
              <h2 className="mb-4 font-medium" style={{ fontSize: '24px' }}>Needle states</h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {(['idle', 'running', 'wrong', 'correct'] as NeedleState[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setNeedleState(s)}
                    className={`flex cursor-pointer flex-col items-center gap-3 rounded-lg border p-5 transition-[border-color,background-color] duration-[120ms] ${
                      needleState === s ? 'border-brand bg-brand-muted' : 'border-border bg-subtle/40 hover:bg-subtle'
                    }`}
                  >
                    <Needle state={s} size={42} />
                    <span className="font-mono" style={{ fontSize: '13px' }}>{s}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-border bg-card p-6">
              <h2 className="mb-2 font-medium" style={{ fontSize: '24px' }}>Real hintGraph.ts trace</h2>
              <p className="mb-5 text-text-secondary" style={{ fontSize: '15px' }}>
                Exact LangGraph node names from backend/src/graphs/hintGraph.ts.
              </p>
              <div className="flex flex-wrap items-center gap-2 font-mono" style={{ fontSize: '13px' }}>
                {TRACE_NODES.map((node, i) => (
                  <div key={node} className="flex items-center gap-2">
                    <span className="rounded-md border border-border-strong bg-subtle px-3 py-1.5 text-text-primary">
                      {node}
                    </span>
                    {i < TRACE_NODES.length - 1 && <span className="text-text-muted">→</span>}
                  </div>
                ))}
              </div>
            </section>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
