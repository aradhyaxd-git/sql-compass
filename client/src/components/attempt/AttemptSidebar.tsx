import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FileText,
  Database,
  History,
  CheckCircle2,
  AlertCircle,
  XCircle,
  ArrowUpRight,
} from 'lucide-react'
import SchemaViewer from '@/components/assignment/SchemaViewer'
import type { Assignment, AssignmentSchema } from '@/types/assignment.types'

export type LeftTab = 'question' | 'schema' | 'history'

export interface AttemptItem {
  _id: string
  correct?: boolean
  status?: string
  executedAt: string
  query: string
  rowCount: number
}

interface AttemptSidebarProps {
  assignment: Assignment
  schema: AssignmentSchema | undefined
  schemaLoading: boolean
  attempts?: AttemptItem[]
  onInsertSnippet: (snippet: string) => void
  onRestoreQuery: (query: string) => void
}

export const AttemptSidebar: React.FC<AttemptSidebarProps> = ({
  assignment,
  schema,
  schemaLoading,
  attempts,
  onInsertSnippet,
  onRestoreQuery,
}) => {
  const [leftTab, setLeftTab] = useState<LeftTab>('question')

  const attemptCount = attempts?.length ?? 0

  const tabs = [
    { id: 'question' as const, label: 'Brief', icon: FileText },
    { id: 'schema' as const, label: 'Schema', icon: Database },
    {
      id: 'history' as const,
      label: 'History',
      count: attemptCount,
      icon: History,
    },
  ]

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-card">
      {/* Tabs */}
      <div
        className="flex shrink-0 border-b border-border bg-subtle"
        role="tablist"
        aria-label="Challenge sidebar sections"
      >
        {tabs.map((tab) => {
          const active = leftTab === tab.id
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setLeftTab(tab.id)}
              className={`relative flex flex-1 items-center justify-center gap-1.5 py-2.5 font-sans text-xs transition-colors ${
                active
                  ? 'bg-card font-semibold text-brand'
                  : 'bg-transparent font-medium text-text-secondary hover:text-text-primary'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{tab.label}</span>
              {'count' in tab && (tab.count ?? 0) > 0 && (
                <span className="font-mono text-xs text-text-muted tabular-nums">
                  ({tab.count})
                </span>
              )}
              {active && (
                <motion.span
                  layoutId="attempt-sidebar-active-tab"
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-brand"
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Tab Panels */}
      <div className="relative flex-1 min-h-0 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          {leftTab === 'question' && (
            <motion.div
              key="question-panel"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
              className="h-full overflow-y-auto px-4 py-5"
            >
              <h2 className="mb-2.5 font-display text-base font-semibold tracking-tight text-text-primary">
                Requirement
              </h2>
              <p className="mb-6 font-sans text-sm leading-relaxed text-text-secondary">
                {assignment.description}
              </p>

              {assignment.tags && assignment.tags.length > 0 && (
                <div>
                  <div className="mb-2.5 font-mono text-xs font-semibold uppercase tracking-wide text-text-muted">
                    SQL Concepts
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {assignment.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-brand-border bg-brand-light px-2 py-0.5 font-mono text-xs text-brand"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {leftTab === 'schema' && (
            <motion.div
              key="schema-panel"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
              className="h-full overflow-hidden"
            >
              <SchemaViewer
                schema={schema}
                isLoading={schemaLoading}
                onInsertText={onInsertSnippet}
              />
            </motion.div>
          )}

          {leftTab === 'history' && (
            <motion.div
              key="history-panel"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
              className="flex h-full flex-col gap-2.5 overflow-y-auto p-4"
            >
              {!attempts || attempts.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-4 py-12 text-center font-sans text-xs text-text-muted">
                  <History className="mb-2.5 h-6 w-6 opacity-40" />
                  <span className="font-medium text-text-secondary">
                    No submissions recorded yet
                  </span>
                  <span className="mt-1 text-text-muted">
                    Execute your first query to track your history.
                  </span>
                </div>
              ) : (
                attempts.map((att) => {
                  const isCorrect = att.correct === true
                  const isError = att.status === 'error'
                  const badgeClass = isCorrect
                    ? 'bg-online-bg text-online'
                    : isError
                    ? 'bg-danger-bg text-danger'
                    : 'bg-warning-bg text-warning'
                  const statusLabel = isCorrect
                    ? 'Accepted'
                    : isError
                    ? 'Syntax Error'
                    : 'Mismatch'

                  return (
                    <div
                      key={att._id}
                      className="flex flex-col gap-2 rounded-md border border-border bg-subtle p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          {isCorrect ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-online" />
                          ) : isError ? (
                            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-danger" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5 shrink-0 text-warning" />
                          )}
                          <span
                            className={`rounded px-1.5 py-0.5 font-mono text-xs font-semibold ${badgeClass}`}
                          >
                            {statusLabel}
                          </span>
                        </div>

                        <span className="font-mono text-xs text-text-muted tabular-nums">
                          {new Date(att.executedAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>

                      <pre className="max-h-16 overflow-hidden whitespace-pre-wrap rounded border border-border-subtle bg-canvas px-2.5 py-1.5 font-mono text-xs leading-snug text-text-secondary">
                        {att.query}
                      </pre>

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <span className="font-mono text-xs text-text-muted tabular-nums">
                          {att.rowCount} {att.rowCount === 1 ? 'row' : 'rows'}
                        </span>

                        <button
                          type="button"
                          onClick={() => onRestoreQuery(att.query)}
                          title="Load this query into the SQL editor"
                          className="inline-flex items-center gap-1 rounded border border-border bg-transparent px-2 py-1 font-sans text-xs font-semibold text-brand transition-colors hover:border-brand-border hover:bg-brand-muted"
                        >
                          <span>Restore</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default AttemptSidebar
