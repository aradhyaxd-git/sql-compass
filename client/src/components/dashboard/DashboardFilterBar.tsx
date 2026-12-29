import React, { useState, useRef, useEffect } from 'react'
import { Search, ChevronDown, List, LayoutGrid, X } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { Difficulty } from '@/types/assignment.types'

export type Filter = 'all' | Difficulty
export type StatusFilter = 'all' | 'solved' | 'unsolved'
export type ViewMode = 'list' | 'cards'

interface DashboardFilterBarProps {
  filter: Filter
  onFilterChange: (f: Filter) => void
  statusFilter: StatusFilter
  onStatusFilterChange: (s: StatusFilter) => void
  searchQuery: string
  onSearchQueryChange: (q: string) => void
  allTopics: string[]
  selectedTopic: string
  onTopicChange: (t: string) => void
  viewMode: ViewMode
  onViewModeChange: (v: ViewMode) => void
}

export const DashboardFilterBar: React.FC<DashboardFilterBarProps> = ({
  filter,
  onFilterChange,
  statusFilter,
  onStatusFilterChange,
  searchQuery,
  onSearchQueryChange,
  allTopics,
  selectedTopic,
  onTopicChange,
  viewMode,
  onViewModeChange,
}) => {
  const [topicOpen, setTopicOpen] = useState(false)
  const [topicSearch, setTopicSearch] = useState('')
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setTopicOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTopicOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const visibleTopics = allTopics.filter((t) =>
    t.toLowerCase().includes(topicSearch.trim().toLowerCase())
  )

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex flex-wrap items-center gap-2">
        {/* Search */}
        <div className="relative">
          <Search
            size={14}
            className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-text-muted"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="Search challenges…"
            aria-label="Search challenges"
            className="h-8 w-56 rounded-md border border-border-strong bg-card pr-3 pl-8 text-[13px] text-text-primary placeholder:text-text-subtle focus-visible:border-brand focus-visible:outline-2 focus-visible:outline-brand"
          />
        </div>

        {/* Searchable topic dropdown (replaces raw horizontal scrollbar) */}
        {allTopics.length > 0 && (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={topicOpen}
              onClick={() => setTopicOpen((o) => !o)}
              className={cn(
                'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-[13px] transition-[border-color,background-color,color] duration-[120ms]',
                selectedTopic !== 'all'
                  ? 'border-brand bg-brand-muted font-medium text-brand'
                  : 'border-border-strong bg-card text-text-secondary hover:text-text-primary'
              )}
            >
              <span>{selectedTopic === 'all' ? 'All topics' : selectedTopic}</span>
              {selectedTopic !== 'all' ? (
                <X
                  size={13}
                  onClick={(e) => {
                    e.stopPropagation()
                    onTopicChange('all')
                  }}
                />
              ) : (
                <ChevronDown size={13} />
              )}
            </button>

            {topicOpen && (
              <div
                role="listbox"
                aria-label="Filter by topic"
                className="absolute top-full left-0 z-30 mt-1.5 w-60 overflow-hidden rounded-md border border-border-strong bg-card shadow-lg"
              >
                <div className="border-b border-border p-1.5">
                  <input
                    type="search"
                    autoFocus
                    value={topicSearch}
                    onChange={(e) => setTopicSearch(e.target.value)}
                    placeholder="Filter topics…"
                    aria-label="Filter topics"
                    className="h-8 w-full rounded border border-border bg-canvas px-2 text-xs text-text-primary placeholder:text-text-subtle focus-visible:border-brand focus-visible:outline-none"
                  />
                </div>
                <div className="max-h-56 overflow-y-auto p-1">
                  <button
                    type="button"
                    role="option"
                    aria-selected={selectedTopic === 'all'}
                    onClick={() => {
                      onTopicChange('all')
                      setTopicOpen(false)
                      setTopicSearch('')
                    }}
                    className={cn(
                      'flex w-full cursor-pointer items-center rounded px-2.5 py-1.5 text-left text-xs',
                      selectedTopic === 'all'
                        ? 'bg-brand-muted font-semibold text-brand'
                        : 'text-text-secondary hover:bg-subtle hover:text-text-primary'
                    )}
                  >
                    All topics
                  </button>
                  {visibleTopics.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      role="option"
                      aria-selected={selectedTopic === topic}
                      onClick={() => {
                        onTopicChange(topic)
                        setTopicOpen(false)
                        setTopicSearch('')
                      }}
                      className={cn(
                        'flex w-full cursor-pointer items-center rounded px-2.5 py-1.5 text-left text-xs',
                        selectedTopic === topic
                          ? 'bg-brand-muted font-semibold text-brand'
                          : 'text-text-secondary hover:bg-subtle hover:text-text-primary'
                      )}
                    >
                      {topic}
                    </button>
                  ))}
                  {visibleTopics.length === 0 && (
                    <div className="px-2.5 py-3 text-center text-xs text-text-muted">
                      No matching topics.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Difficulty select */}
        <select
          aria-label="Filter by difficulty"
          value={filter}
          onChange={(e) => onFilterChange(e.target.value as Filter)}
          className="h-8 cursor-pointer rounded-md border border-border-strong bg-card px-2.5 text-[13px] text-text-secondary focus-visible:border-brand focus-visible:outline-2 focus-visible:outline-brand"
        >
          <option value="all">All levels</option>
          <option value="easy">Foundations</option>
          <option value="medium">Intermediate</option>
          <option value="hard">Advanced</option>
        </select>

        {/* Status select */}
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value as StatusFilter)}
          className="h-8 cursor-pointer rounded-md border border-border-strong bg-card px-2.5 text-[13px] text-text-secondary focus-visible:border-brand focus-visible:outline-2 focus-visible:outline-brand"
        >
          <option value="all">All statuses</option>
          <option value="solved">Solved</option>
          <option value="unsolved">Unsolved</option>
        </select>
      </div>

      {/* View toggle */}
      <div
        role="group"
        aria-label="View mode"
        className="inline-flex items-center rounded-md border border-border bg-subtle p-0.5"
      >
        <button
          type="button"
          aria-pressed={viewMode === 'list'}
          onClick={() => onViewModeChange('list')}
          className={cn(
            'inline-flex h-7 cursor-pointer items-center gap-1 rounded px-2.5 text-xs font-medium transition-[background-color,color] duration-[120ms]',
            viewMode === 'list' ? 'bg-card text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary'
          )}
        >
          <List size={13} />
          <span>List</span>
        </button>
        <button
          type="button"
          aria-pressed={viewMode === 'cards'}
          onClick={() => onViewModeChange('cards')}
          className={cn(
            'inline-flex h-7 cursor-pointer items-center gap-1 rounded px-2.5 text-xs font-medium transition-[background-color,color] duration-[120ms]',
            viewMode === 'cards' ? 'bg-card text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary'
          )}
        >
          <LayoutGrid size={13} />
          <span>Cards</span>
        </button>
      </div>
    </div>
  )
}

export default DashboardFilterBar
