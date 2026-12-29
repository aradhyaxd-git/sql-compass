import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import Attempt from '@/pages/Attempt'

const executeMock = vi.fn()
const cancelQueryMock = vi.fn()
const resetMock = vi.fn()
let capturedEditorOnRun: (() => void) | undefined
let mockIsLoading = false

vi.mock('@/hooks/useAssignments', () => ({
  useAssignments: () => ({ data: [] }),
  useAssignment: () => ({
    isLoading: false,
    data: {
      _id: 'a1',
      title: 'Test Challenge',
      difficulty: 'easy',
      description: 'Select all rows',
      requirements: [],
      tags: ['SELECT'],
    },
  }),
  useAssignmentSchema: () => ({ isLoading: false, data: [] }),
}))

vi.mock('@/hooks/useQueryExecution', () => ({
  useQueryExecution: () => ({
    queryState: { status: 'success', data: { rows: [{ id: 1 }], columns: ['id'], rowCount: 1, duration: 5, verdict: 'correct', xpEarned: 20 } },
    execute: executeMock,
    cancelQuery: cancelQueryMock,
    reset: resetMock,
    isLoading: mockIsLoading,
  }),
}))

vi.mock('@/hooks/useHints', () => ({
  useHint: () => ({ hintData: null, hint: null, isLoading: false, requestHint: vi.fn(), clearHint: vi.fn() }),
}))

vi.mock('@/hooks/useProfile', () => ({
  useAssignmentAttempts: () => ({ data: [], refetch: vi.fn() }),
}))

vi.mock('@/components/layout/Navbar', () => ({ default: () => <nav /> }))
vi.mock('@/components/attempt/AttemptSidebar', () => ({ default: () => <aside /> }))
vi.mock('@/components/editor/ResultsTable', () => ({ default: () => <div data-testid="results" /> }))
vi.mock('@/components/editor/HintPanel', () => ({ default: () => <div /> }))
vi.mock('@/components/editor/SuccessBanner', () => ({ default: () => <div data-testid="success-banner" /> }))
vi.mock('@/components/editor/SQLEditor', () => ({
  default: ({ onRun, onChange }: { onRun?: () => void; onChange?: (v: string) => void }) => {
    capturedEditorOnRun = onRun
    return (
      <button type="button" data-testid="sql-editor" onClick={() => onChange?.('SELECT 1;')}>
        Mock Editor
      </button>
    )
  },
}))

function renderAttempt() {
  return render(
    <MemoryRouter initialEntries={['/attempt/a1']}>
      <Routes>
        <Route path="/attempt/:id" element={<Attempt />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('Attempt page handlers', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    capturedEditorOnRun = undefined
    mockIsLoading = false
  })

  it('uses the same run handler for keyboard shortcut (cancels when loading)', () => {
    mockIsLoading = true
    renderAttempt()

    expect(capturedEditorOnRun).toBeDefined()
    capturedEditorOnRun?.()

    expect(cancelQueryMock).toHaveBeenCalledTimes(1)
    expect(executeMock).not.toHaveBeenCalled()
  })

  it('clears query results when Reset is clicked', () => {
    renderAttempt()

    fireEvent.click(screen.getByTestId('sql-editor'))
    resetMock.mockClear()

    const resetBtn = screen.getByRole('button', { name: /reset/i })
    fireEvent.click(resetBtn)

    expect(resetMock).toHaveBeenCalledTimes(1)
  })
})
