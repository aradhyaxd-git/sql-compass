import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  Position,
  MarkerType,
  type Node,
  type Edge,
  type NodeProps,
  type NodeTypes,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import {
  Database,
  Table as TableIcon,
  Copy,
  Check,
  Plus,
  List,
  Network,
  KeyRound,
  Link2,
} from 'lucide-react'
import Spinner from '@/components/ui/Spinner'
import type { AssignmentSchema, ColumnInfo, TableSchema } from '@/types/assignment.types'

interface SchemaViewerProps {
  schema: AssignmentSchema | undefined
  isLoading: boolean
  onInsertText?: (text: string) => void
}

type ViewMode = 'list' | 'diagram'

interface ForeignKeyLink {
  sourceTable: string
  sourceColumn: string
  targetTable: string
  targetColumn: string
}

interface SchemaTableNodeData extends Record<string, unknown> {
  table: TableSchema
  primaryKeys: string[]
  foreignKeys: string[]
  onInsertText?: (text: string) => void
}

type SchemaTableNodeType = Node<SchemaTableNodeData, 'schemaTable'>

function normalizeTableMatch(base: string, tableName: string): boolean {
  const b = base.toLowerCase()
  const t = tableName.toLowerCase()
  if (t === b || t === `${b}s` || t === `${b}es`) return true
  if (b.endsWith('y') && t === `${b.slice(0, -1)}ies`) return true
  if (t.endsWith('s') && t.slice(0, -1) === b) return true
  return false
}

function inferForeignKeys(schema: AssignmentSchema): ForeignKeyLink[] {
  const links: ForeignKeyLink[] = []
  const seen = new Set<string>()

  for (const source of schema) {
    for (const col of source.columns) {
      const colLower = col.name.toLowerCase()
      if (colLower === 'id' || !colLower.endsWith('_id')) continue

      const base = colLower.slice(0, -3)
      if (!base) continue

      const target = schema.find(
        (candidate) =>
          candidate.tableName !== source.tableName &&
          normalizeTableMatch(base, candidate.tableName)
      )
      if (!target) continue

      const targetCol =
        target.columns.find((c) => c.name.toLowerCase() === 'id') ??
        target.columns.find((c) => c.name.toLowerCase() === colLower) ??
        target.columns[0]

      if (!targetCol) continue

      const key = `${source.tableName}.${col.name}->${target.tableName}.${targetCol.name}`
      if (seen.has(key)) continue
      seen.add(key)

      links.push({
        sourceTable: source.tableName,
        sourceColumn: col.name,
        targetTable: target.tableName,
        targetColumn: targetCol.name,
      })
    }
  }

  return links
}

function SchemaTableNode({ data }: NodeProps<SchemaTableNodeType>) {
  const { table, primaryKeys, foreignKeys, onInsertText } = data

  return (
    <div className="min-w-[216px] overflow-hidden rounded-lg border border-border-strong bg-elevated shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-subtle px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <TableIcon className="h-3.5 w-3.5 shrink-0 text-brand" />
          <span className="truncate font-mono text-xs font-semibold text-text-primary">
            {table.tableName}
          </span>
        </div>
        <span className="shrink-0 font-mono text-xs text-text-muted tabular-nums">
          {table.columns.length}
        </span>
      </div>

      <div className="divide-y divide-border-subtle">
        {table.columns.map((col: ColumnInfo) => {
          const isPk = primaryKeys.includes(col.name)
          const isFk = foreignKeys.includes(col.name)

          return (
            <div
              key={col.name}
              className="group relative flex items-center justify-between gap-4 px-3 py-1.5 transition-colors hover:bg-subtle/70"
            >
              <Handle
                type="target"
                position={Position.Left}
                id={col.name}
                className="!h-2 !w-2 !border !border-border-strong !bg-card transition-colors group-hover:!border-brand group-hover:!bg-brand"
              />

              <div className="flex min-w-0 items-center gap-1.5">
                {isPk ? (
                  <KeyRound className="h-3 w-3 shrink-0 text-xp" aria-label="Primary key" />
                ) : isFk ? (
                  <Link2 className="h-3 w-3 shrink-0 text-brand" aria-label="Foreign key" />
                ) : null}

                {onInsertText ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      onInsertText(col.name)
                    }}
                    title={`Insert "${col.name}"`}
                    className="nodrag truncate font-mono text-xs font-medium text-text-primary transition-colors hover:text-brand"
                  >
                    {col.name}
                  </button>
                ) : (
                  <span className="truncate font-mono text-xs font-medium text-text-primary">
                    {col.name}
                  </span>
                )}
              </div>

              <span className="shrink-0 rounded bg-brand-muted px-1.5 py-0.5 font-mono text-xs text-brand">
                {col.type}
              </span>

              <Handle
                type="source"
                position={Position.Right}
                id={col.name}
                className="!h-2 !w-2 !border !border-border-strong !bg-card transition-colors group-hover:!border-brand group-hover:!bg-brand"
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}

const NODE_TYPES: NodeTypes = {
  schemaTable: SchemaTableNode,
}

function SchemaDiagram({
  schema,
  onInsertText,
}: {
  schema: AssignmentSchema
  onInsertText?: (text: string) => void
}) {
  const { nodes, edges, fkCount } = useMemo(() => {
    const fkLinks = inferForeignKeys(schema)
    const colsPerRow = schema.length <= 2 ? 2 : schema.length <= 4 ? 2 : 3
    const xGap = 290
    const yGap = 240

    const rowHeights: number[] = []
    schema.forEach((t, idx) => {
      const row = Math.floor(idx / colsPerRow)
      const estHeight = Math.max(120, 44 + t.columns.length * 34 + 32)
      rowHeights[row] = Math.max(rowHeights[row] ?? 0, estHeight)
    })

    const computedNodes: SchemaTableNodeType[] = schema.map((table, idx) => {
      const col = idx % colsPerRow
      const row = Math.floor(idx / colsPerRow)
      const y = rowHeights
        .slice(0, row)
        .reduce((acc, h) => acc + Math.max(yGap - 40, h), 0)

      const primaryKeys = table.columns
        .filter((c) => c.name.toLowerCase() === 'id')
        .map((c) => c.name)

      const foreignKeys = fkLinks
        .filter((link) => link.sourceTable === table.tableName)
        .map((link) => link.sourceColumn)

      return {
        id: table.tableName,
        type: 'schemaTable',
        position: { x: col * xGap, y },
        data: { table, primaryKeys, foreignKeys, onInsertText },
      }
    })

    const computedEdges: Edge[] = fkLinks.map((link) => ({
      id: `${link.sourceTable}.${link.sourceColumn}->${link.targetTable}.${link.targetColumn}`,
      source: link.sourceTable,
      sourceHandle: link.sourceColumn,
      target: link.targetTable,
      targetHandle: link.targetColumn,
      type: 'smoothstep',
      animated: false,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 14,
        height: 14,
        color: 'var(--brand-primary)',
      },
      className: 'schema-fk-edge',
    }))

    return { nodes: computedNodes, edges: computedEdges, fkCount: fkLinks.length }
  }, [schema, onInsertText])

  const schemaKey = useMemo(() => schema.map((t) => t.tableName).join('|'), [schema])

  return (
    <div className="relative flex h-full min-h-[320px] w-full flex-col bg-canvas">
      <div className="flex shrink-0 items-center justify-between border-b border-border bg-subtle px-3 py-1.5 text-xs text-text-muted">
        <span className="font-mono tabular-nums">
          {schema.length} {schema.length === 1 ? 'table' : 'tables'}
          {fkCount > 0 ? ` · ${fkCount} inferred ${fkCount === 1 ? 'relation' : 'relations'}` : ''}
        </span>
        <span className="font-sans text-text-muted">Scroll to zoom · Drag to pan</span>
      </div>

      <div className="relative flex-1 min-h-0 w-full [&_.react-flow__attribution]:!hidden [&_.react-flow__background]:bg-canvas [&_.react-flow__controls]:!overflow-hidden [&_.react-flow__controls]:!rounded-lg [&_.react-flow__controls]:!border [&_.react-flow__controls]:!border-border [&_.react-flow__controls]:!bg-elevated [&_.react-flow__controls]:!shadow-sm [&_.react-flow__controls-button]:!border-b [&_.react-flow__controls-button]:!border-border-subtle [&_.react-flow__controls-button]:!bg-elevated [&_.react-flow__controls-button]:!text-text-secondary [&_.react-flow__controls-button]:transition-colors [&_.react-flow__controls-button:hover]:!bg-subtle [&_.react-flow__controls-button:hover]:!text-text-primary [&_.react-flow__controls-button:last-child]:!border-b-0 [&_.react-flow__controls-button_svg]:!fill-current [&_.react-flow__edge-path]:!stroke-[var(--brand-primary)] [&_.react-flow__edge-path]:!stroke-[1.75px]">
        <ReactFlow
          key={schemaKey}
          nodes={nodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.3}
          maxZoom={1.75}
          nodesConnectable={false}
          elementsSelectable={true}
          proOptions={{ hideAttribution: true }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={18}
            size={1}
            color="var(--border-strong)"
          />
          <Controls showInteractive={false} position="bottom-right" />
        </ReactFlow>
      </div>
    </div>
  )
}

export default function SchemaViewer({ schema, isLoading, onInsertText }: SchemaViewerProps) {
  const [activeTable, setActiveTable] = useState(0)
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [copiedIdentifier, setCopiedIdentifier] = useState<string | null>(null)

  const handleCopy = (e: React.MouseEvent, text: string) => {
    e.stopPropagation()
    navigator.clipboard.writeText(text).catch(() => {})
    setCopiedIdentifier(text)
    setTimeout(() => {
      setCopiedIdentifier((prev) => (prev === text ? null : prev))
    }, 1500)
  }

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <Spinner />
      </div>
    )
  }

  if (!schema || schema.length === 0) {
    return (
      <div className="flex h-full items-center justify-center px-6 text-center font-sans text-xs text-text-muted">
        No schema details available for this problem
      </div>
    )
  }

  const table = schema[activeTable] ?? schema[0]

  return (
    <div className="flex h-full flex-col overflow-hidden bg-card">
      {/* Top Toolbar: View Toggle + Table Count */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-subtle px-3 py-2">
        <div
          className="inline-flex items-center rounded-md border border-border bg-canvas p-0.5"
          role="tablist"
          aria-label="Schema view mode"
        >
          {([
            { id: 'list' as const, label: 'List', icon: List },
            { id: 'diagram' as const, label: 'Diagram', icon: Network },
          ]).map((option) => {
            const Icon = option.icon
            const isActive = viewMode === option.id
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setViewMode(option.id)}
                className={`relative flex items-center gap-1.5 rounded px-2.5 py-1 font-sans text-xs font-medium transition-colors ${
                  isActive
                    ? 'text-text-primary'
                    : 'text-text-muted hover:text-text-secondary'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="schema-view-toggle-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-0 rounded bg-subtle border border-border-subtle shadow-sm"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{option.label}</span>
              </button>
            )
          })}
        </div>

        <span className="font-mono text-xs text-text-muted tabular-nums">
          {schema.length} {schema.length === 1 ? 'table' : 'tables'}
        </span>
      </div>

      <div className="relative flex-1 min-h-0 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          {viewMode === 'list' ? (
            <motion.div
              key="list-view"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
              className="flex h-full flex-col overflow-hidden"
            >
              {/* Table Tabs */}
              {schema.length > 1 && (
                <div className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-border bg-subtle/60 px-3 py-2">
                  {schema.map((t, i) => {
                    const active = activeTable === i
                    return (
                      <button
                        key={t.tableName}
                        type="button"
                        onClick={() => setActiveTable(i)}
                        className={`flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
                          active
                            ? 'border-brand-border bg-brand-muted font-semibold text-brand'
                            : 'border-border bg-transparent font-medium text-text-secondary hover:border-border-strong hover:text-text-primary'
                        }`}
                      >
                        <TableIcon className="h-3.5 w-3.5 shrink-0" />
                        <span>{t.tableName}</span>
                      </button>
                    )
                  })}
                </div>
              )}

              {/* Schema Content */}
              <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-4">
                {/* Columns Definition */}
                <section>
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wide text-brand">
                      <Database className="h-3.5 w-3.5" />
                      <span className="tabular-nums">
                        Columns ({table.columns.length})
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleCopy(e, table.tableName)}
                      title="Copy table name"
                      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-xs transition-colors ${
                        copiedIdentifier === table.tableName
                          ? 'border-online/40 bg-online-bg text-online'
                          : 'border-border bg-transparent text-text-muted hover:border-border-strong hover:text-text-primary'
                      }`}
                    >
                      {copiedIdentifier === table.tableName ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      <span>
                        {copiedIdentifier === table.tableName
                          ? 'Copied'
                          : table.tableName}
                      </span>
                    </button>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    {table.columns.map((col) => {
                      const isCopied = copiedIdentifier === col.name
                      return (
                        <div
                          key={col.name}
                          className={`group flex items-center justify-between gap-2 rounded-md border border-border bg-subtle px-3 py-2 transition-colors ${
                            onInsertText ? 'hover:border-brand-border hover:bg-elevated' : ''
                          }`}
                        >
                          {onInsertText ? (
                            <button
                              type="button"
                              onClick={() => onInsertText(col.name)}
                              title={`Click to insert "${col.name}" into editor`}
                              className="flex min-w-0 flex-1 items-center gap-2 text-left"
                            >
                              <Plus className="h-3.5 w-3.5 shrink-0 text-brand opacity-75 transition-opacity group-hover:opacity-100" />
                              <span className="truncate font-mono text-xs font-semibold text-text-primary">
                                {col.name}
                              </span>
                            </button>
                          ) : (
                            <span className="truncate font-mono text-xs font-semibold text-text-primary">
                              {col.name}
                            </span>
                          )}

                          <div className="flex shrink-0 items-center gap-2">
                            <span className="rounded bg-brand-light px-1.5 py-0.5 font-mono text-xs text-brand">
                              {col.type}
                            </span>
                            {col.nullable && (
                              <span className="rounded border border-warning/25 bg-warning-bg px-1.5 py-0.5 font-mono text-xs font-medium text-warning">
                                NULL
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={(e) => handleCopy(e, col.name)}
                              title="Copy column name"
                              aria-label={`Copy column ${col.name}`}
                              className={`flex items-center justify-center rounded p-1 transition-colors ${
                                isCopied
                                  ? 'text-online'
                                  : 'text-text-muted hover:bg-card hover:text-text-primary'
                              }`}
                            >
                              {isCopied ? (
                                <Check className="h-3.5 w-3.5" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </section>

                {/* Sample Rows Section */}
                {table.sampleRows && table.sampleRows.length > 0 && (
                  <section>
                    <div className="mb-2.5 font-mono text-xs font-semibold uppercase tracking-wide text-text-secondary tabular-nums">
                      Sample Data ({table.sampleRows.length}{' '}
                      {table.sampleRows.length === 1 ? 'row' : 'rows'})
                    </div>

                    <div className="overflow-x-auto rounded-md border border-border bg-subtle">
                      <table className="w-full border-collapse text-left font-mono text-xs">
                        <thead>
                          <tr className="border-b border-border bg-card">
                            {table.columns.map((col) => (
                              <th
                                key={col.name}
                                className="whitespace-nowrap border-r border-border px-3 py-2 font-semibold text-text-secondary last:border-r-0"
                              >
                                {col.name}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {table.sampleRows.map((row, i) => (
                            <tr
                              key={i}
                              className="border-b border-border-subtle odd:bg-transparent even:bg-card last:border-b-0"
                            >
                              {table.columns.map((col) => {
                                const val = row[col.name]
                                return (
                                  <td
                                    key={col.name}
                                    className="max-w-[160px] truncate whitespace-nowrap border-r border-border-subtle px-3 py-1.5 text-text-primary tabular-nums last:border-r-0"
                                  >
                                    {val === null || val === undefined ? (
                                      <span className="italic text-text-muted">null</span>
                                    ) : (
                                      String(val)
                                    )}
                                  </td>
                                )
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="diagram-view"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
              className="h-full w-full"
            >
              <SchemaDiagram schema={schema} onInsertText={onInsertText} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
