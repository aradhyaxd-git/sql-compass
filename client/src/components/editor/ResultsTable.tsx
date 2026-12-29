import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  flexRender,
  type SortingState,
} from '@tanstack/react-table'
import {
  useLegacyTable,
  getCoreRowModel,
  getSortedRowModel,
  type LegacyColumnDef,
} from '@tanstack/react-table/legacy'
import { useVirtualizer } from '@tanstack/react-virtual'
import {
  CheckCircle2,
  AlertCircle,
  Play,
  Download,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Cpu,
  Info,
  Check,
} from 'lucide-react'
import LatticeLoader from '@/components/ui/LatticeLoader'
import { cn } from '@/lib/cn'
import type { QueryState } from '@/types/query.types'
import { getRunShortcut } from '@/utils/platform'

interface Props {
  queryState: QueryState
}

type ResultRow = Record<string, unknown>

const ROW_HEIGHT = 36

function downloadCsv(columns: string[], rows: ResultRow[], rawTuples?: unknown[][]) {
  const header = columns.map((col) => `"${col.replace(/"/g, '""')}"`).join(',')
  const lines = rows.map((row, i) =>
    columns
      .map((col, colIdx) => {
        const val = rawTuples && rawTuples[i] ? rawTuples[i][colIdx] : row[col]
        if (val === null || val === undefined) return ''
        return `"${String(val).replace(/"/g, '""')}"`
      })
      .join(',')
  )

  const blob = new Blob([[header, ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', `query_results_${Date.now()}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function isNumericColumn(rows: ResultRow[], col: string): boolean {
  let sawValue = false
  for (let i = 0; i < Math.min(rows.length, 40); i++) {
    const val = rows[i]?.[col]
    if (val === null || val === undefined || val === '') continue
    sawValue = true
    if (typeof val === 'number') continue
    if (typeof val === 'string' && /^-?\d+(\.\d+)?$/.test(val.trim())) continue
    return false
  }
  return sawValue
}

function IdleState() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2.5 p-6 text-text-muted">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-subtle text-brand">
        <Play size={16} className="ml-0.5" />
      </div>
      <span className="font-mono text-xs text-text-secondary">
        Press {getRunShortcut()} to run your query
      </span>
    </div>
  )
}

function ExecutingState() {
  return (
    <div className="flex h-full items-center justify-center p-6 text-brand">
      <LatticeLoader
        status="working"
        label="Running query"
        doneLabel="Ran in"
        errorLabel="Failed after"
        pattern="orbit"
        grid={3}
        shape="round"
        fontSize={13}
        showTimer
      />
    </div>
  )
}

interface DataGridProps {
  columns: string[]
  rows: ResultRow[]
  rawTuples?: unknown[][]
}

function VirtualResultGrid({ columns, rows, rawTuples }: DataGridProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const copyTimerRef = useRef<number | null>(null)
  const shouldReduceMotion = useReducedMotion()
  const [sorting, setSorting] = useState<SortingState>([])
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const tableData = useMemo<ResultRow[]>(() => {
    if (!rawTuples) return rows
    return rows.map((row, rowIdx) => {
      const normalized: ResultRow = { ...row }
      columns.forEach((_, colIdx) => {
        if (rawTuples[rowIdx] && colIdx < rawTuples[rowIdx].length) {
          normalized[`__c${colIdx}`] = rawTuples[rowIdx][colIdx]
        }
      })
      return normalized
    })
  }, [columns, rows, rawTuples])

  const numericFlags = useMemo(
    () =>
      columns.map((col, colIdx) => {
        const key = rawTuples ? `__c${colIdx}` : col
        return isNumericColumn(tableData, key)
      }),
    [columns, rawTuples, tableData]
  )

  const columnDefs = useMemo<LegacyColumnDef<ResultRow>[]>(
    () =>
      columns.map((col, colIdx) => {
        const accessorKey = rawTuples ? `__c${colIdx}` : col
        const isNum = numericFlags[colIdx]
        return {
          id: `${col}-${colIdx}`,
          accessorKey,
          header: col,
          meta: { isNumeric: isNum },
          sortingFn: isNum
            ? (rowA: { getValue: (id: string) => unknown }, rowB: { getValue: (id: string) => unknown }, columnId: string) => {
                const a = Number(rowA.getValue(columnId))
                const b = Number(rowB.getValue(columnId))
                const aNaN = Number.isNaN(a)
                const bNaN = Number.isNaN(b)
                if (aNaN && bNaN) return 0
                if (aNaN) return 1
                if (bNaN) return -1
                return a - b
              }
            : 'alphanumeric',
          cell: (info) => info.getValue(),
        }
      }),
    [columns, rawTuples, numericFlags]
  )

  const table = useLegacyTable({
    data: tableData,
    columns: columnDefs,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  const tableRows = table.getRowModel().rows

  const shouldVirtualize = tableRows.length > 80

  const rowVirtualizer = useVirtualizer({
    count: shouldVirtualize ? tableRows.length : 0,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 12,
    initialRect: { width: 800, height: 480 },
  })

  const virtualItems = rowVirtualizer.getVirtualItems()
  const totalSize = rowVirtualizer.getTotalSize()
  const paddingTop = shouldVirtualize && virtualItems.length > 0 ? virtualItems[0].start : 0
  const paddingBottom =
    shouldVirtualize && virtualItems.length > 0
      ? totalSize - virtualItems[virtualItems.length - 1].end
      : 0

  const renderedRows = shouldVirtualize
    ? virtualItems.map((virtualRow) => ({ row: tableRows[virtualRow.index], index: virtualRow.index }))
    : tableRows.map((row, index) => ({ row, index }))

  const handleCopyCell = (cellKey: string, val: unknown) => {
    if (val === null || val === undefined) return
    navigator.clipboard?.writeText(String(val)).catch(() => {})
    setCopiedKey(cellKey)
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current)
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedKey((prev) => (prev === cellKey ? null : prev))
      copyTimerRef.current = null
    }, 1200)
  }

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  return (
    <div ref={scrollRef} className="min-h-0 flex-1 overflow-auto">
      <table className="w-full border-collapse text-left font-mono text-xs">
        <thead className="sticky top-0 z-10 bg-subtle shadow-[0_1px_0_var(--border-default)]">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              <th className="w-10 border-b border-border px-3 py-2 text-right text-xs font-medium text-text-muted tabular-nums">
                #
              </th>
              {headerGroup.headers.map((header, colIdx) => {
                const isNum = numericFlags[colIdx]
                const sorted = header.column.getIsSorted()
                return (
                  <th
                    key={header.id}
                    className={cn(
                      'border-b border-border px-3 py-2 whitespace-nowrap font-semibold text-text-secondary',
                      isNum && 'text-right'
                    )}
                  >
                    <button
                      type="button"
                      onClick={header.column.getToggleSortingHandler()}
                      className={cn(
                        'inline-flex cursor-pointer items-center gap-1.5 rounded px-1 py-0.5 transition-colors hover:bg-canvas hover:text-text-primary',
                        isNum && 'flex-row-reverse'
                      )}
                      aria-label={`Sort by ${String(header.column.columnDef.header)}`}
                    >
                      <span>{flexRender(header.column.columnDef.header, header.getContext())}</span>
                      {sorted === 'asc' ? (
                        <ArrowUp size={12} className="text-brand" />
                      ) : sorted === 'desc' ? (
                        <ArrowDown size={12} className="text-brand" />
                      ) : (
                        <ArrowUpDown size={12} className="text-text-muted opacity-60" />
                      )}
                    </button>
                  </th>
                )
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {paddingTop > 0 && (
            <tr>
              <td colSpan={columns.length + 1} style={{ height: paddingTop }} />
            </tr>
          )}
          {renderedRows.map(({ row, index }) => (
            <tr
              key={row.id}
              style={{ height: ROW_HEIGHT }}
              className="border-b border-border-subtle transition-[background-color] duration-[120ms] even:bg-subtle/40 hover:bg-brand-muted"
            >
              <td className="px-3 py-1.5 text-right text-xs text-text-muted tabular-nums">
                {index + 1}
              </td>
              {row.getVisibleCells().map((cell, colIdx) => {
                const isNum = numericFlags[colIdx]
                const val = cell.getValue()
                const isNull = val === null || val === undefined
                const cellKey = `${row.id}-${cell.column.id}`
                const isCopied = copiedKey === cellKey
                return (
                  <td
                    key={cell.id}
                    onClick={() => handleCopyCell(cellKey, val)}
                    title={isNull ? 'NULL' : isCopied ? 'Copied' : 'Click to copy value'}
                    className={cn(
                      'max-w-[280px] truncate px-3 py-1.5 whitespace-nowrap text-text-primary transition-[background-color,color] duration-[140ms]',
                      !isNull && 'cursor-pointer hover:bg-brand-light',
                      isCopied && 'bg-brand-muted text-brand',
                      isNum && 'text-right font-medium tabular-nums'
                    )}
                  >
                    {isNull ? (
                      <span className="inline-flex rounded border border-border bg-subtle px-1.5 py-0.5 text-xs italic text-text-muted">
                        null
                      </span>
                    ) : isCopied ? (
                      <motion.span
                        key="copied"
                        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.92 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: shouldReduceMotion ? 0 : 0.14, ease: [0.23, 1, 0.32, 1] }}
                        className="inline-flex items-center gap-1 font-medium text-brand"
                      >
                        <Check size={12} />
                        <span>Copied</span>
                      </motion.span>
                    ) : (
                      String(val)
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
          {paddingBottom > 0 && (
            <tr>
              <td colSpan={columns.length + 1} style={{ height: paddingBottom }} />
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export default function ResultsTable({ queryState }: Props) {
  const [showPlanDetails, setShowPlanDetails] = useState(false)
  const shouldReduceMotion = useReducedMotion()

  if (queryState.status === 'idle') return <IdleState />
  if (queryState.status === 'loading') return <ExecutingState />

  if (queryState.status === 'error') {
    return (
      <div className="flex items-start gap-3 border-b border-danger/25 bg-danger-bg px-5 py-4">
        <AlertCircle size={18} className="mt-0.5 shrink-0 text-danger" />
        <div className="min-w-0">
          <div className="mb-1 text-xs font-semibold text-danger">Query error</div>
          <p className="font-mono text-xs leading-relaxed text-text-primary">
            {queryState.error.message}
          </p>
          {queryState.error.hint && (
            <p className="mt-1.5 text-xs text-text-secondary">{queryState.error.hint}</p>
          )}
        </div>
      </div>
    )
  }

  const { columns, rows, rawTuples, rowCount, duration, executionPlan, xpEarned } = queryState.data

  if (rows.length === 0) {
    return (
      <div className="flex h-full items-center justify-center gap-2 text-text-secondary">
        <CheckCircle2 size={16} className="text-online" />
        <span className="font-mono text-xs">
          Query ran cleanly — 0 rows returned ({duration}ms)
        </span>
      </div>
    )
  }

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.16, ease: [0.23, 1, 0.32, 1] }}
      className="flex h-full flex-col bg-card"
    >
      {/* Execution status bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-subtle px-4 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-online tabular-nums">
            <CheckCircle2 size={14} />
            {rowCount} {rowCount === 1 ? 'row' : 'rows'}
          </span>
          <span className="font-mono text-xs text-text-muted tabular-nums">
            {duration}ms
          </span>

          {executionPlan && (
            <div className="flex items-center gap-1.5">
              <span className="rounded border border-border bg-canvas px-1.5 py-0.5 font-mono text-xs text-text-secondary tabular-nums">
                Cost {executionPlan.totalCost.toFixed(1)}
              </span>
              {executionPlan.hasIndexScan && (
                <span className="rounded border border-brand-border bg-brand-muted px-1.5 py-0.5 font-mono text-xs text-brand">
                  Index Scan
                </span>
              )}
              {executionPlan.hasSeqScan && !executionPlan.hasIndexScan && (
                <span className="rounded border border-border bg-canvas px-1.5 py-0.5 font-mono text-xs text-text-secondary">
                  Seq Scan
                </span>
              )}
              <button
                type="button"
                onClick={() => setShowPlanDetails((prev) => !prev)}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-0.5 font-mono text-xs transition-colors',
                  showPlanDetails
                    ? 'border-brand bg-brand text-brand-on'
                    : 'border-border bg-canvas text-text-secondary hover:border-border-strong hover:text-text-primary'
                )}
              >
                <span>Plan</span>
                {showPlanDetails ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => downloadCsv(columns, rows, rawTuples)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-border bg-canvas px-2.5 py-1 font-mono text-xs text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary"
          >
            <Download size={12} />
            <span>Export CSV</span>
          </button>

          {xpEarned !== undefined && xpEarned > 0 && (
            <span className="rounded bg-xp-bg px-2 py-1 font-mono text-xs font-semibold text-xp tabular-nums">
              +{xpEarned} XP
            </span>
          )}
        </div>
      </div>

      {/* Collapsible Execution Plan Drawer */}
      <AnimatePresence initial={false}>
        {showPlanDetails && executionPlan && (
          <motion.div
            initial={shouldReduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: [0.23, 1, 0.32, 1] }}
            className="overflow-hidden border-b border-border bg-canvas"
          >
            <div className="space-y-3 px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-text-primary">
                  <Cpu size={14} className="text-brand" />
                  <span>PostgreSQL Execution Plan</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {executionPlan.nodeTypes.map((nt) => (
                    <span
                      key={nt}
                      className="rounded border border-border bg-subtle px-2 py-0.5 font-mono text-xs text-text-secondary"
                    >
                      {nt}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { label: 'Total cost', value: executionPlan.totalCost.toFixed(2) },
                  { label: 'Startup cost', value: executionPlan.startupCost.toFixed(2) },
                  { label: 'Est. rows', value: String(executionPlan.planRows) },
                  { label: 'Row width', value: `${executionPlan.planWidth} B` },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-md border border-border-subtle bg-subtle px-3 py-2"
                  >
                    <div className="text-xs text-text-muted">{metric.label}</div>
                    <div className="mt-0.5 font-mono text-sm font-semibold text-text-primary tabular-nums">
                      {metric.value}
                    </div>
                  </div>
                ))}
              </div>

              <div
                className={cn(
                  'flex items-start gap-2 rounded-md border px-3 py-2 text-xs leading-relaxed text-text-secondary',
                  executionPlan.hasSeqScan && !executionPlan.hasIndexScan
                    ? 'border-warning/30 bg-warning-bg'
                    : 'border-brand-border bg-brand-muted'
                )}
              >
                <Info
                  size={14}
                  className={cn(
                    'mt-0.5 shrink-0',
                    executionPlan.hasSeqScan && !executionPlan.hasIndexScan
                      ? 'text-warning'
                      : 'text-brand'
                  )}
                />
                <span>
                  {executionPlan.hasSeqScan && !executionPlan.hasIndexScan
                    ? 'Sequential scan: PostgreSQL reads every page in the table. On larger datasets, consider an index on your filter columns.'
                    : executionPlan.hasIndexScan
                      ? 'Index scan: PostgreSQL reads directly from an index, reducing page scans.'
                      : 'Plan executed within sandbox constraints.'}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Virtualized, sortable result table */}
      <VirtualResultGrid columns={columns} rows={rows} rawTuples={rawTuples} />
    </motion.div>
  )
}
