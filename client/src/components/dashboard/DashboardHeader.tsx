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
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 20,
        marginBottom: 28,
      }}
    >
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <h1
            style={{
              fontFamily: 'var(--font-serif)',
              fontWeight: 450,
              fontOpticalSizing: 'auto',
              fontSize: 36,
              color: 'var(--text-primary)',
              letterSpacing: '-0.015em',
              lineHeight: 1.12,
              margin: 0,
            }}
          >
            {firstName ? `Welcome back, ${firstName}` : username ? `Welcome back, @${username}` : 'Challenges'}
          </h1>
          {username && (
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--brand-primary)',
                background: 'var(--brand-muted)',
                border: '1px solid var(--brand-border)',
                padding: '2px 8px',
                borderRadius: 6,
              }}
            >
              @{username}
            </span>
          )}
        </div>
        <p
          style={{
            fontSize: 14,
            color: 'var(--text-secondary)',
            marginTop: 6,
            marginBottom: 0,
            fontFamily: 'var(--font-sans)',
            maxWidth: 620,
            lineHeight: 1.55,
          }}
        >
          Master real-world SQL with hands-on practice, live database execution, and intelligent guided hints.
        </p>
      </div>

      {/* Progress Summary Cards */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <div
          style={{
            padding: '12px 18px',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-default)',
            borderRadius: 8,
            minWidth: 120,
          }}
        >
          <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', marginBottom: 2 }}>
            SOLVED
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <CheckCircle2 size={16} color="var(--status-online)" />
            <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
              {missionsCompleted}
            </span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              / {totalMissions}
            </span>
          </div>
        </div>

        <div
          style={{
            padding: '12px 18px',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-default)',
            borderRadius: 8,
            minWidth: 120,
          }}
        >
          <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', marginBottom: 2 }}>
            EXPERIENCE
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Award size={16} color="var(--status-xp)" />
            <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
              {totalXP}
            </span>
            <span style={{ fontSize: 11, color: 'var(--status-xp)', fontFamily: 'var(--font-mono)' }}>
              XP
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardHeader
