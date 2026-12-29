import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Check, ChevronLeft, ChevronRight, Database, Pause, Play, X } from 'lucide-react'
import Needle, { type NeedleState } from '@/components/mascot/Needle'

type ClauseId = 'from' | 'join' | 'where' | 'group' | 'having' | 'select' | 'order' | 'limit'
type TokenKind = 'kw' | 'fn' | 'str' | 'num'

interface CustomerRow {
  id: number
  name: string
  city: string
}

interface OrderRow {
  order_id: number
  customer_id: number
  total_amount: number
  status: 'paid' | 'cancelled'
}

interface StageRow {
  key: string
  cells: Record<string, string | number>
  dropped?: boolean
  note?: string
}

interface StageSpec {
  id: ClauseId
  label: string
  clauseLine: number
  tables: ('customers' | 'orders')[]
  summary: string
  inCount: number
  outCount: number
  columns: { key: string; label: string; numeric?: boolean }[]
  rows: StageRow[]
}

const CUSTOMERS: CustomerRow[] = [
  { id: 1, name: 'Aarav Sharma', city: 'Bengaluru' },
  { id: 2, name: 'Priya Nair', city: 'Kochi' },
  { id: 3, name: 'Kabir Mehta', city: 'Mumbai' },
  { id: 4, name: 'Rohan Verma', city: 'Delhi' },
  { id: 5, name: 'Ananya Iyer', city: 'Chennai' },
  { id: 6, name: 'Neha Joshi', city: 'Pune' },
]

const ORDERS: OrderRow[] = [
  { order_id: 101, customer_id: 1, total_amount: 420, status: 'paid' },
  { order_id: 102, customer_id: 1, total_amount: 380, status: 'paid' },
  { order_id: 103, customer_id: 2, total_amount: 610, status: 'paid' },
  { order_id: 104, customer_id: 2, total_amount: 290, status: 'cancelled' },
  { order_id: 105, customer_id: 3, total_amount: 180, status: 'paid' },
  { order_id: 106, customer_id: 4, total_amount: 540, status: 'paid' },
  { order_id: 107, customer_id: 4, total_amount: 460, status: 'paid' },
  { order_id: 108, customer_id: 5, total_amount: 720, status: 'paid' },
  { order_id: 109, customer_id: 6, total_amount: 510, status: 'paid' },
  { order_id: 110, customer_id: 6, total_amount: 140, status: 'cancelled' },
]

const SCHEMA_PEEK: Record<'customers' | 'orders', { columns: { name: string; type: string; key?: string }[] }> = {
  customers: {
    columns: [
      { name: 'id', type: 'integer', key: 'PK' },
      { name: 'name', type: 'text' },
      { name: 'city', type: 'text' },
    ],
  },
  orders: {
    columns: [
      { name: 'order_id', type: 'integer', key: 'PK' },
      { name: 'customer_id', type: 'integer', key: 'FK' },
      { name: 'total_amount', type: 'numeric' },
      { name: 'status', type: 'text' },
    ],
  },
}

const SQL_LINES: { clause: ClauseId; tokens: { text: string; kind?: TokenKind }[] }[] = [
  {
    clause: 'select',
    tokens: [
      { text: 'SELECT ', kind: 'kw' },
      { text: 'c.name, ' },
      { text: 'SUM', kind: 'fn' },
      { text: '(o.total_amount) ' },
      { text: 'AS ', kind: 'kw' },
      { text: 'total_spend' },
    ],
  },
  {
    clause: 'from',
    tokens: [
      { text: 'FROM ', kind: 'kw' },
      { text: 'customers c' },
    ],
  },
  {
    clause: 'join',
    tokens: [
      { text: 'JOIN ', kind: 'kw' },
      { text: 'orders o ' },
      { text: 'ON ', kind: 'kw' },
      { text: 'c.id = o.customer_id' },
    ],
  },
  {
    clause: 'where',
    tokens: [
      { text: 'WHERE ', kind: 'kw' },
      { text: 'o.status = ' },
      { text: "'paid'", kind: 'str' },
    ],
  },
  {
    clause: 'group',
    tokens: [
      { text: 'GROUP BY ', kind: 'kw' },
      { text: 'c.id, c.name' },
    ],
  },
  {
    clause: 'having',
    tokens: [
      { text: 'HAVING ', kind: 'kw' },
      { text: 'SUM', kind: 'fn' },
      { text: '(o.total_amount) >= ' },
      { text: '200', kind: 'num' },
    ],
  },
  {
    clause: 'order',
    tokens: [
      { text: 'ORDER BY ', kind: 'kw' },
      { text: 'total_spend ' },
      { text: 'DESC', kind: 'kw' },
    ],
  },
  {
    clause: 'limit',
    tokens: [
      { text: 'LIMIT ', kind: 'kw' },
      { text: '5', kind: 'num' },
      { text: ';' },
    ],
  },
]

const TOKEN_COLOR: Record<TokenKind, string> = {
  kw: 'var(--xi-kw)',
  fn: 'var(--xi-fn)',
  str: 'var(--xi-str)',
  num: 'var(--xi-num)',
}

function buildStages(): StageSpec[] {
  const joined = ORDERS.map((o) => {
    const c = CUSTOMERS.find((x) => x.id === o.customer_id)!
    return { ...o, name: c.name }
  })
  const paid = joined.filter((r) => r.status === 'paid')

  const groupMap = new Map<number, { id: number; name: string; count: number; total: number }>()
  for (const r of paid) {
    const cur = groupMap.get(r.customer_id) ?? { id: r.customer_id, name: r.name, count: 0, total: 0 }
    cur.count += 1
    cur.total += r.total_amount
    groupMap.set(r.customer_id, cur)
  }
  const groups = Array.from(groupMap.values())
  const kept = groups.filter((g) => g.total >= 200)
  const ordered = [...kept].sort((a, b) => b.total - a.total)
  const limited = ordered.slice(0, 5)

  return [
    {
      id: 'from',
      label: 'FROM',
      clauseLine: 1,
      tables: ['customers'],
      summary: 'Read all rows from the base table customers.',
      inCount: 6,
      outCount: 6,
      columns: [
        { key: 'id', label: 'c.id', numeric: true },
        { key: 'name', label: 'c.name' },
        { key: 'city', label: 'c.city' },
      ],
      rows: CUSTOMERS.map((c) => ({ key: `c-${c.id}`, cells: { id: c.id, name: c.name, city: c.city } })),
    },
    {
      id: 'join',
      label: 'JOIN',
      clauseLine: 2,
      tables: ['customers', 'orders'],
      summary: 'Match each customer row to orders on c.id = o.customer_id.',
      inCount: 6,
      outCount: joined.length,
      columns: [
        { key: 'order_id', label: 'order_id', numeric: true },
        { key: 'name', label: 'c.name' },
        { key: 'total_amount', label: 'amount', numeric: true },
        { key: 'status', label: 'status' },
      ],
      rows: joined.map((r) => ({
        key: `o-${r.order_id}`,
        cells: { order_id: r.order_id, name: r.name, total_amount: `$${r.total_amount}`, status: r.status },
      })),
    },
    {
      id: 'where',
      label: 'WHERE',
      clauseLine: 3,
      tables: ['orders'],
      summary: "Drop rows where o.status is not 'paid'. Two cancelled orders fall away.",
      inCount: joined.length,
      outCount: paid.length,
      columns: [
        { key: 'order_id', label: 'order_id', numeric: true },
        { key: 'name', label: 'c.name' },
        { key: 'total_amount', label: 'amount', numeric: true },
        { key: 'status', label: 'status' },
      ],
      rows: joined.map((r) => ({
        key: `o-${r.order_id}`,
        dropped: r.status !== 'paid',
        note: r.status !== 'paid' ? 'dropped' : undefined,
        cells: { order_id: r.order_id, name: r.name, total_amount: `$${r.total_amount}`, status: r.status },
      })),
    },
    {
      id: 'group',
      label: 'GROUP BY',
      clauseLine: 4,
      tables: ['customers'],
      summary: 'Collapse orders belonging to the same customer into one group.',
      inCount: paid.length,
      outCount: groups.length,
      columns: [
        { key: 'id', label: 'c.id', numeric: true },
        { key: 'name', label: 'c.name' },
        { key: 'count', label: 'rows grouped', numeric: true },
        { key: 'total', label: 'SUM(amount)', numeric: true },
      ],
      rows: groups.map((g) => ({
        key: `g-${g.id}`,
        cells: { id: g.id, name: g.name, count: `${g.count} → 1`, total: `$${g.total}` },
      })),
    },
    {
      id: 'having',
      label: 'HAVING',
      clauseLine: 5,
      tables: ['orders'],
      summary: 'Filter groups whose summed total is below 200.',
      inCount: groups.length,
      outCount: kept.length,
      columns: [
        { key: 'id', label: 'c.id', numeric: true },
        { key: 'name', label: 'c.name' },
        { key: 'total', label: 'SUM(amount)', numeric: true },
      ],
      rows: groups.map((g) => ({
        key: `g-${g.id}`,
        dropped: g.total < 200,
        note: g.total < 200 ? 'below 200' : undefined,
        cells: { id: g.id, name: g.name, total: `$${g.total}` },
      })),
    },
    {
      id: 'select',
      label: 'SELECT',
      clauseLine: 0,
      tables: ['customers', 'orders'],
      summary: 'Keep only the requested output columns and alias total_spend.',
      inCount: kept.length,
      outCount: kept.length,
      columns: [
        { key: 'name', label: 'name' },
        { key: 'total_spend', label: 'total_spend', numeric: true },
      ],
      rows: kept.map((g) => ({
        key: `g-${g.id}`,
        cells: { name: g.name, total_spend: `$${g.total}` },
      })),
    },
    {
      id: 'order',
      label: 'ORDER BY',
      clauseLine: 6,
      tables: [],
      summary: 'Reorder surviving groups by total_spend from highest to lowest.',
      inCount: kept.length,
      outCount: ordered.length,
      columns: [
        { key: 'name', label: 'name' },
        { key: 'total_spend', label: 'total_spend', numeric: true },
      ],
      rows: ordered.map((g) => ({
        key: `g-${g.id}`,
        cells: { name: g.name, total_spend: `$${g.total}` },
      })),
    },
    {
      id: 'limit',
      label: 'LIMIT 5',
      clauseLine: 7,
      tables: [],
      summary: 'Emit the final 5 rows as the query result.',
      inCount: ordered.length,
      outCount: limited.length,
      columns: [
        { key: 'name', label: 'name' },
        { key: 'total_spend', label: 'total_spend', numeric: true },
      ],
      rows: limited.map((g) => ({
        key: `g-${g.id}`,
        cells: { name: g.name, total_spend: `$${g.total}` },
      })),
    },
  ]
}

const AUTO_ADVANCE_MS = 2800

export function QueryXRay() {
  const reduced = useReducedMotion()
  const stages = useMemo(() => buildStages(), [])
  const [stageIdx, setStageIdx] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [isHovered, setIsHovered] = useState(false)
  const [hoveredClause, setHoveredClause] = useState<ClauseId | null>(null)
  const [pinnedTable, setPinnedTable] = useState<'customers' | 'orders' | null>(null)
  const [copiedCellKey, setCopiedCellKey] = useState<string | null>(null)
  const copyTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const copyCellValue = useCallback(async (cellKey: string, rawValue: string | number) => {
    const text = String(rawValue)
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      } else {
        const el = document.createElement('textarea')
        el.value = text
        el.setAttribute('readonly', '')
        el.style.position = 'fixed'
        el.style.opacity = '0'
        document.body.appendChild(el)
        el.select()
        document.execCommand('copy')
        document.body.removeChild(el)
      }
      setCopiedCellKey(cellKey)
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedCellKey((curr) => (curr === cellKey ? null : curr))
        copyTimerRef.current = null
      }, 1400)
    } catch {
      // Clipboard access denied — fail quietly without interrupting interaction
    }
  }, [])

  const activeStage = stages[stageIdx]
  const focusedClause = hoveredClause ?? activeStage.id
  const needleState: NeedleState =
    activeStage.id === 'limit'
      ? 'correct'
      : activeStage.outCount < activeStage.inCount
        ? 'wrong'
        : stageIdx === 0
          ? 'idle'
          : 'running'

  // Stop auto-playback when reduced motion is preferred (derived instead of setState in effect)
  const effectivePlaying = isPlaying && !reduced

  useEffect(() => {
    if (!effectivePlaying || isHovered) return
    const timer = window.setInterval(() => {
      setStageIdx((i) => (i + 1) % stages.length)
    }, AUTO_ADVANCE_MS)
    return () => window.clearInterval(timer)
  }, [effectivePlaying, isHovered, stages.length])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        setIsPlaying(false)
        setStageIdx((i) => Math.min(stages.length - 1, i + 1))
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        setIsPlaying(false)
        setStageIdx((i) => Math.max(0, i - 1))
      } else if (e.key === 'Escape') {
        setPinnedTable(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [stages.length])

  const pausePlayback = () => setIsPlaying(false)

  const jumpToClause = (clause: ClauseId) => {
    const idx = stages.findIndex((s) => s.id === clause)
    if (idx !== -1) {
      pausePlayback()
      setStageIdx(idx)
    }
  }

  return (
    <div
      className="overflow-hidden rounded-2xl border"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        background: 'var(--xi-surface)',
        borderColor: 'var(--xi-rule-strong)',
        boxShadow: 'var(--xi-highlight), var(--xi-shadow-panel)',
      }}
    >
      {/* Scrubber bar (13px minimum, readable clickable controls) */}
      <div
        className="flex flex-wrap items-center justify-between gap-4 border-b px-5 py-5 sm:px-6"
        style={{ background: 'var(--xi-elevated)', borderColor: 'var(--xi-rule)' }}
      >
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Execution stages">
          {stages.map((s, idx) => {
            const active = idx === stageIdx
            const linked = hoveredClause === s.id
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  pausePlayback()
                  setStageIdx(idx)
                }}
                onMouseEnter={() => setHoveredClause(s.id)}
                onMouseLeave={() => setHoveredClause(null)}
                onFocus={() => setHoveredClause(s.id)}
                onBlur={() => setHoveredClause(null)}
                className="relative cursor-pointer rounded-md px-3 py-1.5 transition-colors duration-[120ms]"
                style={{
                  fontFamily: "'Geist Mono', monospace",
                  fontSize: '13px',
                  fontWeight: active ? 600 : 500,
                  color: active || linked ? 'var(--xi-accent)' : 'var(--xi-secondary)',
                  background: !active && linked ? 'var(--xi-accent-soft)' : 'transparent',
                }}
              >
                {active && (
                  <motion.span
                    layoutId="xray-stage-pill"
                    transition={
                      reduced
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 440, damping: 32, mass: 0.7 }
                    }
                    className="absolute inset-0 rounded-md border"
                    style={{ background: 'var(--xi-accent-soft)', borderColor: 'var(--xi-accent)' }}
                  />
                )}
                <span className="relative z-10">{s.label}</span>
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-3">
          <div
            className="flex items-center gap-2"
            style={{ fontFamily: "'Geist Mono', monospace", fontSize: '13px', color: 'var(--xi-secondary)' }}
          >
            <Needle state={needleState} size={22} />
            <span className="inline-flex items-center gap-1 tabular-nums">
              <span className="relative inline-flex min-w-[1.5ch] justify-end overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={`in-${activeStage.inCount}`}
                    initial={reduced ? false : { opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? undefined : { opacity: 0, y: 8 }}
                    transition={reduced ? { duration: 0 } : { duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                  >
                    {activeStage.inCount}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span>in →</span>
              <span className="relative inline-flex min-w-[1.5ch] justify-end overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.strong
                    key={`out-${activeStage.outCount}`}
                    initial={reduced ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? undefined : { opacity: 0, y: -8 }}
                    transition={reduced ? { duration: 0 } : { duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                    style={{ color: 'var(--xi-text)' }}
                  >
                    {activeStage.outCount}
                  </motion.strong>
                </AnimatePresence>
              </span>
              <span>out</span>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label={isPlaying ? 'Pause auto-playback' : 'Play auto-playback'}
              aria-pressed={isPlaying}
              onClick={() => setIsPlaying((playing) => !playing)}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border transition-colors duration-[120ms]"
              style={{
                borderColor: isPlaying ? 'var(--xi-accent)' : 'var(--xi-rule-strong)',
                background: isPlaying ? 'var(--xi-accent-soft)' : 'transparent',
                color: isPlaying ? 'var(--xi-accent)' : 'var(--xi-text)',
              }}
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            </button>
            <button
              type="button"
              aria-label="Previous clause"
              disabled={stageIdx === 0}
              onClick={() => {
                pausePlayback()
                setStageIdx((i) => Math.max(0, i - 1))
              }}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border disabled:opacity-35"
              style={{ borderColor: 'var(--xi-rule-strong)', color: 'var(--xi-text)' }}
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              aria-label="Next clause"
              disabled={stageIdx === stages.length - 1}
              onClick={() => {
                pausePlayback()
                setStageIdx((i) => Math.min(stages.length - 1, i + 1))
              }}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border disabled:opacity-35"
              style={{ borderColor: 'var(--xi-rule-strong)', color: 'var(--xi-text)' }}
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Range scrubber */}
      <div className="border-b px-5 py-5 sm:px-6" style={{ borderColor: 'var(--xi-rule)', background: 'var(--xi-surface)' }}>
        <input
          type="range"
          min={0}
          max={stages.length - 1}
          value={stageIdx}
          onChange={(e) => {
            pausePlayback()
            setStageIdx(Number(e.target.value))
          }}
          aria-label="Scrub logical execution stage"
          className="h-1.5 w-full cursor-pointer accent-[var(--xi-accent)]"
        />
      </div>

      {/* Main split: SQL Editor (15px Geist Mono, full syntax highlighting, NO dimming!) + Output stage */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1.15fr]">
        <div
          className="flex flex-col border-b lg:border-r lg:border-b-0"
          style={{
            background: 'var(--xi-recessed)',
            borderColor: 'var(--xi-rule)',
            boxShadow: 'var(--xi-shadow-recessed)',
          }}
        >
          <div
            className="flex-1 py-6"
            style={{ fontFamily: "'Geist Mono', monospace", fontSize: '15px', lineHeight: 1.7 }}
          >
            {SQL_LINES.map((line, idx) => {
              const isFocused = focusedClause === line.clause
              return (
                <div
                  key={line.clause}
                  role="button"
                  tabIndex={0}
                  onClick={() => jumpToClause(line.clause)}
                  onMouseEnter={() => setHoveredClause(line.clause)}
                  onMouseLeave={() => setHoveredClause(null)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      jumpToClause(line.clause)
                    }
                  }}
                  className="flex cursor-pointer items-baseline gap-4 py-1.5 pr-5 pl-4 transition-[background-color,border-color] duration-[150ms]"
                  style={{
                    borderLeft: isFocused ? '3px solid var(--xi-accent)' : '3px solid transparent',
                    background: isFocused ? 'var(--xi-accent-soft)' : 'transparent',
                    color: 'var(--xi-text)',
                  }}
                >
                  <span
                    className="w-5 shrink-0 select-none text-right"
                    style={{ fontSize: '13px', color: 'var(--xi-muted)' }}
                  >
                    {idx + 1}
                  </span>
                  <span className="whitespace-pre-wrap">
                    {line.tokens.map((tok, j) => (
                      <span
                        key={j}
                        style={{
                          color: tok.kind ? TOKEN_COLOR[tok.kind] : 'var(--xi-text)',
                          fontWeight: tok.kind === 'kw' ? 500 : 400,
                        }}
                      >
                        {tok.text}
                      </span>
                    ))}
                  </span>
                </div>
              )
            })}
          </div>

          {/* Schema peek buttons (13px, readable) */}
          <div
            className="flex flex-wrap items-center gap-2 border-t px-6 py-4"
            style={{ borderColor: 'var(--xi-rule)', fontSize: '13px' }}
          >
            <span style={{ color: 'var(--xi-secondary)' }}>Schema peek:</span>
            {(['customers', 'orders'] as const).map((tbl) => (
              <button
                key={tbl}
                type="button"
                onClick={() => setPinnedTable((prev) => (prev === tbl ? null : tbl))}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded border px-2.5 py-1 transition-[border-color,color] duration-[120ms]"
                style={{
                  fontFamily: "'Geist Mono', monospace",
                  fontSize: '13px',
                  borderColor: pinnedTable === tbl ? 'var(--xi-accent)' : 'var(--xi-rule-strong)',
                  color: pinnedTable === tbl ? 'var(--xi-accent)' : 'var(--xi-text)',
                  background: pinnedTable === tbl ? 'var(--xi-accent-soft)' : 'transparent',
                }}
              >
                <Database size={13} />
                {tbl}
              </button>
            ))}
          </div>

          <AnimatePresence>
            {pinnedTable && (
              <motion.div
                initial={reduced ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={reduced ? undefined : { opacity: 0, height: 0 }}
                transition={{ duration: 0.18 }}
                className="overflow-hidden border-t px-5 py-3.5"
                style={{ borderColor: 'var(--xi-rule)', background: 'var(--xi-surface)' }}
              >
                <div className="mb-2 flex items-center justify-between" style={{ fontSize: '13px' }}>
                  <span style={{ fontFamily: "'Geist Mono', monospace", fontWeight: 600, color: 'var(--xi-text)' }}>
                    {pinnedTable}
                  </span>
                  <button
                    type="button"
                    aria-label="Close schema peek"
                    onClick={() => setPinnedTable(null)}
                    className="cursor-pointer rounded p-1"
                    style={{ color: 'var(--xi-secondary)' }}
                  >
                    <X size={14} />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2" style={{ fontFamily: "'Geist Mono', monospace", fontSize: '13px', color: 'var(--xi-text)' }}>
                  {SCHEMA_PEEK[pinnedTable].columns.map((c) => (
                    <span
                      key={c.name}
                      className="rounded px-2 py-0.5"
                      style={{ background: 'var(--xi-elevated)', border: '1px solid var(--xi-rule)' }}
                    >
                      {c.name} <span style={{ color: 'var(--xi-secondary)' }}>{c.type}</span>
                      {c.key ? <span style={{ color: 'var(--xi-accent)' }}> {c.key}</span> : null}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Intermediate rows stage (24px title, 15px summary, 13px headers, 15px mono data) */}
        <div className="flex flex-col">
          <div className="border-b px-6 py-5" style={{ borderColor: 'var(--xi-rule)' }}>
            <div className="flex items-baseline gap-2.5">
              <span style={{ fontFamily: "'Geist Mono', monospace", fontSize: '13px', fontWeight: 500, color: 'var(--xi-accent)' }}>
                Step {stageIdx + 1} of {stages.length}
              </span>
              <h2 style={{ fontSize: '24px', fontWeight: 500, letterSpacing: '-0.02em', lineHeight: 1.2, color: 'var(--xi-text)' }}>
                {activeStage.label}
              </h2>
            </div>
            <p className="mt-1.5" style={{ fontSize: '15px', lineHeight: 1.55, color: 'var(--xi-secondary)' }}>
              {activeStage.summary}
            </p>
          </div>

          <div className="flex-1 overflow-x-auto">
            <table className="w-full border-collapse tabular-nums" style={{ fontFamily: "'Geist Mono', monospace" }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--xi-rule)', color: 'var(--xi-secondary)', fontSize: '13px' }}>
                  {activeStage.columns.map((col) => (
                    <th
                      key={col.key}
                      className={`px-6 py-3.5 font-medium ${col.numeric ? 'text-right' : 'text-left'}`}
                    >
                      {col.label}
                    </th>
                  ))}
                  {activeStage.rows.some((r) => r.dropped) && (
                    <th className="px-6 py-3.5 text-right font-medium">result</th>
                  )}
                </tr>
              </thead>
              <tbody>
                <AnimatePresence mode="popLayout" initial={false}>
                  {activeStage.rows.map((row) => (
                    <motion.tr
                      key={row.key}
                      layout={!reduced}
                      initial={reduced ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: row.dropped ? 0.65 : 1, y: 0 }}
                      exit={reduced ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: reduced ? 0 : 0.36, ease: [0.23, 1, 0.32, 1] }}
                      style={{
                        fontSize: '15px',
                        borderBottom: '1px solid var(--xi-rule)',
                        background: row.dropped ? 'var(--xi-error-soft)' : 'transparent',
                        textDecoration: row.dropped ? 'line-through' : 'none',
                      }}
                    >
                      {activeStage.columns.map((col) => {
                        const cellKey = `${activeStage.id}:${row.key}:${col.key}`
                        const value = row.cells[col.key]
                        const isCopied = copiedCellKey === cellKey
                        return (
                          <td
                            key={col.key}
                            className={`p-0 ${col.numeric ? 'text-right' : 'text-left'}`}
                            style={{ color: row.dropped ? 'var(--xi-error)' : 'var(--xi-text)' }}
                          >
                            <button
                              type="button"
                              onClick={() => void copyCellValue(cellKey, value)}
                              title="Click to copy value"
                              aria-label={
                                isCopied ? `Copied ${String(value)}` : `Copy ${String(value)}`
                              }
                              className={`group/cell relative flex w-full cursor-pointer items-center px-6 py-3 transition-[background-color,color] duration-150 focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--xi-accent)] ${
                                col.numeric ? 'justify-end text-right' : 'justify-start text-left'
                              }`}
                              style={{
                                background: isCopied ? 'var(--xi-accent-soft)' : 'transparent',
                                color: 'inherit',
                                textDecoration: row.dropped ? 'line-through' : 'none',
                              }}
                            >
                              <span
                                className="transition-opacity duration-150"
                                style={{ opacity: isCopied ? 0.25 : 1 }}
                              >
                                {value}
                              </span>
                              <AnimatePresence initial={false}>
                                {isCopied && (
                                  <motion.span
                                    key="copied"
                                    initial={reduced ? false : { opacity: 0, scale: 0.9, y: 2 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={reduced ? undefined : { opacity: 0, scale: 0.95, y: -2 }}
                                    transition={
                                      reduced
                                        ? { duration: 0 }
                                        : { duration: 0.16, ease: [0.23, 1, 0.32, 1] }
                                    }
                                    className="pointer-events-none absolute inset-y-0 inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-medium whitespace-nowrap"
                                    style={{
                                      ...(col.numeric ? { right: '1.25rem' } : { left: '1.25rem' }),
                                      height: 'fit-content',
                                      margin: 'auto 0',
                                      fontSize: '12px',
                                      background: 'var(--xi-surface)',
                                      color: 'var(--xi-accent)',
                                      border: '1px solid var(--xi-accent)',
                                      boxShadow: 'var(--shadow-sm)',
                                      textDecoration: 'none',
                                    }}
                                  >
                                    <Check size={12} aria-hidden="true" />
                                    Copied
                                  </motion.span>
                                )}
                              </AnimatePresence>
                            </button>
                          </td>
                        )
                      })}
                      {activeStage.rows.some((r) => r.dropped) && (
                        <td
                          className="px-6 py-3 text-right"
                          style={{ fontSize: '13px', color: row.dropped ? 'var(--xi-error)' : 'var(--xi-accent)' }}
                        >
                          {row.note ?? 'kept'}
                        </td>
                      )}
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default QueryXRay
