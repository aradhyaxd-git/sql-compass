import React from 'react'
import { CheckCircle2, Award } from 'lucide-react'

interface DashboardHeaderProps {
  firstName?: string
  username?: string
  missionsCompleted: number
  totalMissions: number
  totalXP: number
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  firstName,
  username,
  missionsCompleted,
  totalMissions,
  totalXP,
}) => {
  return (
    <div className="mb-7 flex flex-wrap items-start justify-between gap-5">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="m-0 font-serif text-3xl leading-[1.12] font-medium tracking-tight text-text-primary sm:text-4xl">
            {firstName ? `Welcome back, ${firstName}` : username ? `Welcome back, @${username}` : 'Challenges'}
          </h1>
          {username && (
            <span className="rounded-md border border-brand-border bg-brand-muted px-2 py-0.5 font-mono text-xs font-semibold text-brand">
              @{username}
            </span>
          )}
        </div>
        <p className="mt-1.5 mb-0 max-w-[620px] font-sans text-sm leading-relaxed text-text-secondary">
          Master real-world SQL with hands-on practice, live database execution, and intelligent guided hints.
        </p>
      </div>

      {/* Progress Summary Cards */}
      <div className="flex flex-wrap gap-3">
        <div className="min-w-[124px] rounded-lg border border-border bg-subtle px-4.5 py-3">
          <div className="mb-0.5 font-mono text-xs text-text-muted">
            Solved
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 size={16} className="shrink-0 text-online" />
            <span className="font-display text-lg font-bold tabular-nums text-text-primary">
              {missionsCompleted}
            </span>
            <span className="font-mono text-xs tabular-nums text-text-muted">
              / {totalMissions}
            </span>
          </div>
        </div>

        <div className="min-w-[124px] rounded-lg border border-border bg-subtle px-4.5 py-3">
          <div className="mb-0.5 font-mono text-xs text-text-muted">
            Experience
          </div>
          <div className="flex items-center gap-1.5">
            <Award size={16} className="shrink-0 text-xp" />
            <span className="font-display text-lg font-bold tabular-nums text-text-primary">
              {totalXP}
            </span>
            <span className="font-mono text-xs text-xp">
              XP
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardHeader
