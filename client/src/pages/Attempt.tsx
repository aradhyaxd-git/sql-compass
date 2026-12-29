import { useState, useEffect, useMemo, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Group, Panel, Separator } from 'react-resizable-panels'
import { Drawer } from 'vaul'
import { ChevronLeft, ChevronRight, BookOpen } from 'lucide-react'
import { useAssignment, useAssignments, useAssignmentSchema } from '@/hooks/useAssignments'
import { useQueryExecution } from '@/hooks/useQueryExecution'
import { useHint } from '@/hooks/useHints'
import { useAssignmentAttempts } from '@/hooks/useProfile'
import { formatSql } from '@/utils/sqlFormatter'
import Navbar from '@/components/layout/Navbar'
import SQLEditor from '@/components/editor/SQLEditor'
import ResultsTable from '@/components/editor/ResultsTable'
import HintPanel from '@/components/editor/HintPanel'
import SuccessBanner from '@/components/editor/SuccessBanner'
import { AttemptSkeleton } from '@/components/ui/Skeleton'
import AttemptToolbar from '@/components/attempt/AttemptToolbar'
import AttemptSidebar from '@/components/attempt/AttemptSidebar'

export default function Attempt() {
  const { id } = useParams<{ id: string }>()
  const { data: assignments } = useAssignments()
  const { data: assignment, isLoading: assignmentLoading } = useAssignment(id!)
  const { data: schema, isLoading: schemaLoading } = useAssignmentSchema(id!)
  const { queryState, execute, cancelQuery, reset, isLoading: queryLoading } = useQueryExecution(id!)
  const { hintData, hint, isLoading: hintLoading, requestHint, clearHint } = useHint(id!)
  const { data: attempts, refetch: refetchAttempts } = useAssignmentAttempts(id!)
  const [sql, setSql] = useState('')
  const [formatted, setFormatted] = useState(false)
  const formatTimerRef = useRef<number | null>(null)
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 767px)').matches
      : false
  )

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const mq = window.matchMedia('(max-width: 767px)')
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Map schema tables to CodeMirror's schema-aware autocomplete shape.
  const cmSchema = useMemo<Record<string, string[]> | undefined>(() => {
    const tables = (schema as { tables?: { name: string; columns?: { name: string }[] }[] } | undefined)?.tables
    if (!tables || !Array.isArray(tables) || tables.length === 0) return undefined
    const map: Record<string, string[]> = {}
    for (const t of tables) {
      map[t.name] = (t.columns ?? []).map((c) => c.name)
    }
    return map
  }, [schema])

  const { prevId, nextId } = useMemo(() => {
    if (!assignments || !id) return { prevId: null, nextId: null }
    const idx = assignments.findIndex((a) => a._id === id)
    if (idx === -1) return { prevId: null, nextId: null }
    return {
      prevId: idx > 0 ? assignments[idx - 1]._id : null,
      nextId: idx < assignments.length - 1 ? assignments[idx + 1]._id : null,
    }
  }, [assignments, id])

  const handleSqlChange = (value: string) => {
    setSql(value)
    if (queryState.status !== 'idle') reset()
  }

  const handleFormat = () => {
    if (!sql.trim()) return
    setSql(formatSql(sql))
    setFormatted(true)
    if (formatTimerRef.current !== null) {
      window.clearTimeout(formatTimerRef.current)
    }
    formatTimerRef.current = window.setTimeout(() => {
      setFormatted(false)
      formatTimerRef.current = null
    }, 1200)
  }

  useEffect(() => {
    return () => {
      if (formatTimerRef.current !== null) {
        window.clearTimeout(formatTimerRef.current)
      }
    }
  }, [])

  const handleInsertSnippet = (snippet: string) => {
    setSql((prev) => (prev ? `${prev.trim()} ${snippet}` : snippet))
  }

  const handleRunQuery = async () => {
    if (queryLoading) {
      cancelQuery()
      return
    }
    await execute(sql)
    setTimeout(() => refetchAttempts(), 700)
  }

  const handleRestoreQuery = (query: string) => {
    setSql(query)
    reset()
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && (e.key === 'f' || e.key === 'F')) {
        e.preventDefault()
        handleFormat()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [sql])

  if (assignmentLoading) return <AttemptSkeleton />

  if (!assignment) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-canvas text-text-primary">
        <span className="font-mono text-[13px] text-text-muted">Challenge not found</span>
        <Link
          to="/dashboard"
          className="rounded-md border border-brand-border bg-brand-muted px-4 py-2 text-[13px] font-semibold text-brand"
        >
          Back to Challenges
        </Link>
      </div>
    )
  }

  return (
    <>
      <Navbar />
      <div className="flex h-[100dvh] flex-col bg-canvas pt-[54px]">
        <AttemptToolbar
          title={assignment.title}
          difficulty={assignment.difficulty}
          sql={sql}
          queryLoading={queryLoading}
          formatted={formatted}
          onFormat={handleFormat}
          onReset={() => {
            setSql('')
            reset()
          }}
          onRun={handleRunQuery}
        />

        <div className="min-h-0 flex-1 overflow-hidden">
          {!isMobile ? (
            /* Desktop: resizable split workspace */
            <div className="h-full w-full">
              <Group orientation="horizontal" className="h-full w-full">
                <Panel defaultSize="30%" minSize="20%" maxSize="45%" className="flex flex-col overflow-hidden border-r border-border bg-card">
                  <div className="min-h-0 flex-1 overflow-hidden">
                    <AttemptSidebar
                      assignment={assignment}
                      schema={schema}
                      schemaLoading={schemaLoading}
                      attempts={attempts as any}
                      onInsertSnippet={handleInsertSnippet}
                      onRestoreQuery={handleRestoreQuery}
                    />
                  </div>

                  {(prevId || nextId) && (
                    <div className="flex shrink-0 items-center justify-between border-t border-border bg-card px-4 py-2 text-xs">
                      {prevId ? (
                        <Link
                          to={`/attempt/${prevId}`}
                          className="inline-flex items-center gap-1 text-text-secondary hover:text-text-primary"
                        >
                          <ChevronLeft size={14} />
                          <span>Previous</span>
                        </Link>
                      ) : (
                        <span className="text-text-subtle">Previous</span>
                      )}
                      {nextId ? (
                        <Link
                          to={`/attempt/${nextId}`}
                          className="inline-flex items-center gap-1 text-text-secondary hover:text-text-primary"
                        >
                          <span>Next</span>
                          <ChevronRight size={14} />
                        </Link>
                      ) : (
                        <span className="text-text-subtle">Next</span>
                      )}
                    </div>
                  )}
                </Panel>

                <Separator className="group relative flex w-1.5 cursor-col-resize items-center justify-center bg-border transition-[background-color] duration-[120ms] hover:bg-brand active:bg-brand focus-visible:bg-brand focus-visible:outline-none data-[separator=active]:bg-brand">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none h-8 w-[3px] rounded-full bg-text-muted/45 transition-[background-color,transform] duration-[140ms] group-hover:scale-y-110 group-hover:bg-brand-on/90 group-active:scale-y-125 group-active:bg-brand-on group-data-[separator=active]:scale-y-125 group-data-[separator=active]:bg-brand-on"
                  />
                </Separator>

                <Panel defaultSize="70%" minSize="40%" className="flex flex-col overflow-hidden">
                  <Group orientation="vertical" className="h-full w-full">
                    <Panel defaultSize="55%" minSize="20%" className="flex flex-col overflow-hidden bg-card">
                      <div className="min-h-0 flex-1 overflow-hidden">
                        <SQLEditor value={sql} onChange={handleSqlChange} onRun={handleRunQuery} schema={cmSchema} />
                      </div>
                      <HintPanel
                        hintData={hintData}
                        hint={hint}
                        isLoading={hintLoading}
                        onRequest={() => requestHint(sql)}
                        onClear={clearHint}
                      />
                    </Panel>

                    <Separator className="group relative flex h-1.5 cursor-row-resize items-center justify-center bg-border transition-[background-color] duration-[120ms] hover:bg-brand active:bg-brand focus-visible:bg-brand focus-visible:outline-none data-[separator=active]:bg-brand">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none h-[3px] w-8 rounded-full bg-text-muted/45 transition-[background-color,transform] duration-[140ms] group-hover:scale-x-110 group-hover:bg-brand-on/90 group-active:scale-x-125 group-active:bg-brand-on group-data-[separator=active]:scale-x-125 group-data-[separator=active]:bg-brand-on"
                      />
                    </Separator>

                    <Panel defaultSize="45%" minSize="18%" className="flex flex-col overflow-hidden bg-card">
                      {queryState.status === 'success' && (
                        <SuccessBanner
                          rowCount={queryState.data.rowCount}
                          duration={queryState.data.duration}
                          verdict={queryState.data.verdict}
                          xpEarned={queryState.data.xpEarned}
                        />
                      )}
                      <div className="min-h-0 flex-1 overflow-auto">
                        <ResultsTable queryState={queryState} />
                      </div>
                    </Panel>
                  </Group>
                </Panel>
              </Group>
            </div>
          ) : (
            /* Mobile: full-width editor + results with swipeable vaul Brief/Schema/History drawer */
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-between border-b border-border bg-card px-3 py-2">
                <Drawer.Root open={mobileDrawerOpen} onOpenChange={setMobileDrawerOpen}>
                  <Drawer.Trigger asChild>
                    <button
                      type="button"
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border-strong bg-elevated px-3 py-1.5 text-xs font-medium text-text-primary"
                    >
                      <BookOpen size={13} className="text-brand" />
                      <span>Brief &amp; Schema</span>
                    </button>
                  </Drawer.Trigger>
                  <Drawer.Portal>
                    <Drawer.Overlay className="fixed inset-0 z-50 bg-black/50" />
                    <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 flex max-h-[82dvh] flex-col rounded-t-2xl border-t border-border bg-card outline-none">
                      <div className="mx-auto my-2.5 h-1 w-10 shrink-0 rounded-full bg-border-strong" />
                      <div className="min-h-0 flex-1 overflow-hidden">
                        <AttemptSidebar
                          assignment={assignment}
                          schema={schema}
                          schemaLoading={schemaLoading}
                          attempts={attempts as any}
                          onInsertSnippet={(snippet) => {
                            handleInsertSnippet(snippet)
                            setMobileDrawerOpen(false)
                          }}
                          onRestoreQuery={(query) => {
                            handleRestoreQuery(query)
                            setMobileDrawerOpen(false)
                          }}
                        />
                      </div>
                    </Drawer.Content>
                  </Drawer.Portal>
                </Drawer.Root>

                <div className="flex items-center gap-3 text-xs">
                  {prevId && (
                    <Link to={`/attempt/${prevId}`} className="inline-flex items-center gap-0.5 text-text-secondary">
                      <ChevronLeft size={14} />
                      <span>Prev</span>
                    </Link>
                  )}
                  {nextId && (
                    <Link to={`/attempt/${nextId}`} className="inline-flex items-center gap-0.5 text-text-secondary">
                      <span>Next</span>
                      <ChevronRight size={14} />
                    </Link>
                  )}
                </div>
              </div>

              <div className="flex min-h-[38%] flex-1 flex-col overflow-hidden border-b border-border bg-card">
                <div className="min-h-0 flex-1 overflow-hidden">
                  <SQLEditor value={sql} onChange={handleSqlChange} onRun={handleRunQuery} schema={cmSchema} />
                </div>
                <HintPanel
                  hintData={hintData}
                  hint={hint}
                  isLoading={hintLoading}
                  onRequest={() => requestHint(sql)}
                  onClear={clearHint}
                />
              </div>

              <div className="flex min-h-[34%] flex-1 flex-col overflow-hidden bg-card">
                {queryState.status === 'success' && (
                  <SuccessBanner
                    rowCount={queryState.data.rowCount}
                    duration={queryState.data.duration}
                    verdict={queryState.data.verdict}
                    xpEarned={queryState.data.xpEarned}
                  />
                )}
                <div className="min-h-0 flex-1 overflow-auto">
                  <ResultsTable queryState={queryState} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}