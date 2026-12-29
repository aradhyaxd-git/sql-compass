import { useMemo, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2, ArrowRight } from 'lucide-react'
import { useUser } from '@/context/AuthContext'
import { useAssignments } from '@/hooks/useAssignments'
import { useUserStats, useAttemptHistory } from '@/hooks/useProfile'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { ChallengeCardSkeleton } from '@/components/ui/Skeleton'
import Badge from '@/components/ui/Badge'
import Pagination from '@/components/ui/Pagination'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import ChallengeCard from '@/components/dashboard/ChallengeCard'
import DashboardHeader from '@/components/dashboard/DashboardHeader'
import DashboardFilterBar, {
  type Filter,
  type StatusFilter,
  type ViewMode,
} from '@/components/dashboard/DashboardFilterBar'
import type { Difficulty } from '@/types/assignment.types'

const PAGE_SIZE = 12

const DIFFICULTY_META: Record<Difficulty, { label: string; variant: 'success' | 'warning' | 'danger' }> = {
  easy: { label: 'Foundations', variant: 'success' },
  medium: { label: 'Intermediate', variant: 'warning' },
  hard: { label: 'Advanced', variant: 'danger' },
}

export default function Dashboard() {
  const { user } = useUser()
  const [searchParams, setSearchParams] = useSearchParams()

  const filter = (searchParams.get('difficulty') as Filter) || 'all'
  const statusFilter = (searchParams.get('status') as StatusFilter) || 'all'
  const selectedTopic = searchParams.get('topic') || 'all'
  const searchQuery = searchParams.get('q') || ''
  const viewMode = (searchParams.get('view') as ViewMode) || 'list'
  const rawPage = Number(searchParams.get('page') || '1')
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1

  const updateParams = (patch: Record<string, string | null>, resetPage = true) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      for (const [k, v] of Object.entries(patch)) {
        if (!v || v === 'all' || (k === 'view' && v === 'list') || (k === 'page' && v === '1')) {
          next.delete(k)
        } else {
          next.set(k, v)
        }
      }
      if (resetPage && !('page' in patch)) {
        next.delete('page')
      }
      return next
    }, { replace: true })
  }

  const { data: assignments, isLoading, error } = useAssignments()
  const { data: stats } = useUserStats()
  const { data: attemptHistory } = useAttemptHistory()

  const solvedIds = useMemo(() => {
    const ids = new Set<string>()
    if (attemptHistory) {
      for (const a of attemptHistory) {
        if (a.correct) ids.add(a.assignmentId)
      }
    }
    return ids
  }, [attemptHistory])

  // Stable challenge numbers tied to the full unfiltered list.
  const numberedAssignments = useMemo(() => {
    if (!assignments) return []
    return assignments.map((assignment, idx) => ({
      assignment,
      number: idx + 1,
    }))
  }, [assignments])

  const allTopics = useMemo(() => {
    if (!assignments) return []
    const tagSet = new Set<string>()
    for (const a of assignments) {
      if (a.tags) {
        for (const t of a.tags) tagSet.add(t)
      }
    }
    return Array.from(tagSet).sort()
  }, [assignments])

  const continueItem = useMemo(() => {
    if (!numberedAssignments.length) return null
    if (attemptHistory && attemptHistory.length > 0) {
      const latest = attemptHistory.find((a) => !solvedIds.has(a.assignmentId)) ?? attemptHistory[0]
      const match = numberedAssignments.find((item) => item.assignment._id === latest.assignmentId)
      if (match) return match
    }
    return numberedAssignments.find((item) => !solvedIds.has(item.assignment._id)) ?? numberedAssignments[0]
  }, [numberedAssignments, attemptHistory, solvedIds])

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return numberedAssignments.filter(({ assignment: a }) => {
      const matchesDifficulty = filter === 'all' || a.difficulty === filter
      const matchesTopic = selectedTopic === 'all' || (a.tags && a.tags.includes(selectedTopic))
      const isSolved = solvedIds.has(a._id)
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'solved' && isSolved) ||
        (statusFilter === 'unsolved' && !isSolved)
      const matchesSearch =
        q === '' ||
        a.title.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.tags?.some((t) => t.toLowerCase().includes(q))
      return matchesDifficulty && matchesTopic && matchesStatus && matchesSearch
    })
  }, [numberedAssignments, filter, selectedTopic, statusFilter, solvedIds, searchQuery])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const paginated = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE
    return filtered.slice(start, start + PAGE_SIZE)
  }, [filtered, safePage])

  useEffect(() => {
    if (page !== safePage && !isLoading) {
      updateParams({ page: String(safePage) }, false)
    }
  }, [page, safePage, isLoading])

  const handlePageChange = (nextPage: number) => {
    updateParams({ page: String(nextPage) }, false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <Navbar />
      <main className="flex min-h-screen flex-col bg-canvas pt-[54px]">
        <div className="border-b border-border bg-card px-6 pt-8 pb-5">
          <div className="mx-auto max-w-[1200px]">
            <DashboardHeader
              firstName={user?.firstName}
              username={user?.username}
              missionsCompleted={stats?.missionsCompleted ?? 0}
              totalMissions={assignments?.length ?? 0}
              totalXP={stats?.totalXP ?? 0}
            />

            {continueItem && !isLoading && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <div>
                  <div className="text-xs text-text-muted">Continue where you left off</div>
                  <div className="text-sm font-semibold text-text-primary">
                    <span className="mr-2 font-mono text-xs tabular-nums text-text-muted">
                      #{String(continueItem.number).padStart(3, '0')}
                    </span>
                    {continueItem.assignment.title}
                  </div>
                </div>
                <Link
                  to={`/attempt/${continueItem.assignment._id}`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-brand bg-brand px-3.5 text-xs font-semibold text-brand-on transition-[background-color,border-color,transform] duration-[120ms] ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-brand-hover hover:border-brand-hover active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 motion-reduce:active:scale-100"
                >
                  <span>Resume</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            )}

            <DashboardFilterBar
              filter={filter}
              onFilterChange={(f) => updateParams({ difficulty: f })}
              statusFilter={statusFilter}
              onStatusFilterChange={(s) => updateParams({ status: s })}
              searchQuery={searchQuery}
              onSearchQueryChange={(q) => updateParams({ q })}
              allTopics={allTopics}
              selectedTopic={selectedTopic}
              onTopicChange={(t) => updateParams({ topic: t })}
              viewMode={viewMode}
              onViewModeChange={(v) => updateParams({ view: v }, false)}
            />
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-5 px-6 py-7">
          {isLoading && (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-4">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <ChallengeCardSkeleton key={i} />
              ))}
            </div>
          )}

          {error && (
            <div className="rounded-md border border-danger/25 bg-danger-bg p-5 text-sm text-danger">
              Unable to load challenges. Please verify the backend connection.
            </div>
          )}

          {!isLoading && !error && filtered.length === 0 && (
            <div className="rounded-md border border-border bg-card px-6 py-14 text-center">
              <p className="mb-1 text-sm font-semibold text-text-primary">
                No matching challenges
              </p>
              <p className="mb-4 text-[13px] text-text-muted">
                Adjust your search or clear filters to see all available challenges.
              </p>
              <button
                type="button"
                onClick={() => setSearchParams({}, { replace: true })}
                className="cursor-pointer rounded-md border border-border-strong bg-subtle px-3.5 py-1.5 text-xs font-medium text-text-primary hover:bg-elevated"
              >
                Clear filters
              </button>
            </div>
          )}

          {!isLoading && !error && paginated.length > 0 && viewMode === 'list' && (
            <div className="overflow-hidden rounded-lg border border-border bg-card">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="w-16">#</TableHead>
                    <TableHead>Challenge</TableHead>
                    <TableHead className="hidden md:table-cell">Topic</TableHead>
                    <TableHead className="w-32">Difficulty</TableHead>
                    <TableHead className="w-28">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginated.map(({ assignment, number }) => {
                    const isSolved = solvedIds.has(assignment._id)
                    const meta = DIFFICULTY_META[assignment.difficulty]
                    return (
                      <TableRow
                        key={assignment._id}
                        className="group focus-within:bg-subtle/60"
                      >
                        <TableCell className="relative font-mono text-xs text-text-muted">
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 left-0 w-[2px] origin-center scale-y-0 bg-brand transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-y-100 group-focus-within:scale-y-100 motion-reduce:transition-none"
                          />
                          {String(number).padStart(3, '0')}
                        </TableCell>
                        <TableCell>
                          <Link
                            to={`/attempt/${assignment._id}`}
                            className="rounded-sm font-medium text-text-primary transition-colors duration-[120ms] hover:text-brand focus-visible:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
                          >
                            {assignment.title}
                          </Link>
                        </TableCell>
                        <TableCell className="hidden text-xs text-text-muted md:table-cell">
                          {assignment.tags?.[0] ?? 'SQL'}
                        </TableCell>
                        <TableCell>
                          <Badge variant={meta.variant}>{meta.label}</Badge>
                        </TableCell>
                        <TableCell>
                          {isSolved ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-online">
                              <CheckCircle2 size={13} />
                              Solved
                            </span>
                          ) : (
                            <span className="text-xs text-text-muted">Unsolved</span>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}

          {!isLoading && !error && paginated.length > 0 && viewMode === 'cards' && (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-4">
              {paginated.map(({ assignment, number }) => (
                <ChallengeCard
                  key={assignment._id}
                  assignment={assignment}
                  challengeNumber={number}
                  isSolved={solvedIds.has(assignment._id)}
                />
              ))}
            </div>
          )}

          {!isLoading && !error && filtered.length > 0 && (
            <Pagination
              page={safePage}
              pageCount={pageCount}
              total={filtered.length}
              pageSize={PAGE_SIZE}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
