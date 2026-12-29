import React from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, ChevronRight } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import type { Difficulty, Assignment } from '@/types/assignment.types'

const DIFFICULTY_META: Record<Difficulty, { label: string; variant: 'success' | 'warning' | 'danger' }> = {
  easy: { label: 'Foundations', variant: 'success' },
  medium: { label: 'Intermediate', variant: 'warning' },
  hard: { label: 'Advanced', variant: 'danger' },
}

interface ChallengeCardProps {
  assignment: Assignment
  challengeNumber: number
  isSolved: boolean
}

export const ChallengeCard: React.FC<ChallengeCardProps> = ({
  assignment,
  challengeNumber,
  isSolved,
}) => {
  const meta = DIFFICULTY_META[assignment.difficulty]

  return (
    <Link
      to={`/attempt/${assignment._id}`}
      className="group flex h-full flex-col justify-between rounded-lg border border-border bg-card p-5 transition-[border-color,background-color,transform] duration-[120ms] ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-brand active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 motion-reduce:transition-[border-color,background-color] motion-reduce:active:scale-100"
    >
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Badge variant={meta.variant}>{meta.label}</Badge>
            {isSolved && (
              <Badge variant="success">
                <CheckCircle2 size={12} />
                <span>Solved</span>
              </Badge>
            )}
          </div>
          <span className="font-mono text-xs tabular-nums text-text-muted">
            #{String(challengeNumber).padStart(3, '0')}
          </span>
        </div>

        <h2 className="mb-1.5 text-sm font-semibold tracking-tight text-text-primary group-hover:text-brand">
          {assignment.title}
        </h2>

        <p className="line-clamp-2 text-[13px] leading-relaxed text-text-muted">
          {assignment.description}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
        <span className="truncate text-text-muted">
          {assignment.tags?.slice(0, 2).join(', ') || 'SQL'}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 font-medium text-brand">
          <span>{isSolved ? 'Review' : 'Open'}</span>
          <ChevronRight size={13} />
        </span>
      </div>
    </Link>
  )
}

export default ChallengeCard
