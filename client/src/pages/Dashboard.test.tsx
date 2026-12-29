import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Dashboard from '@/pages/Dashboard'
import { readFileSync } from 'fs'
import path from 'path'

vi.mock('@/context/AuthContext', () => ({
  useUser: () => ({ user: { firstName: 'Alex', username: 'alex' } }),
}))
vi.mock('@/hooks/useAssignments', () => ({
  useAssignments: () => ({ data: undefined, isLoading: false, error: null }),
}))
vi.mock('@/hooks/useProfile', () => ({
  useUserStats: () => ({ data: { missionsCompleted: 0, totalXP: 0 } }),
  useAttemptHistory: () => ({ data: [] }),
}))
vi.mock('@/components/layout/Navbar', () => ({ default: () => <nav /> }))
vi.mock('@/components/layout/Footer', () => ({ default: () => <footer /> }))

describe('Dashboard & Ranks consistency', () => {
  it('does not fall back to hardcoded 31 when assignments are unavailable', () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )
    expect(screen.queryByText(/\/ 31/)).not.toBeInTheDocument()
  })

  it('uses Data Commander consistently in Profile.tsx (matching backend attemptService)', () => {
    const profileSrc = readFileSync(path.resolve(__dirname, '../pages/Profile.tsx'), 'utf-8')
    expect(profileSrc).not.toContain('Data Specialist')
  })
})
