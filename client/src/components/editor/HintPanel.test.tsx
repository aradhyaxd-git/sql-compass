import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import HintPanel from './HintPanel'

describe('HintPanel', () => {
  it('renders idle quick-prompt chips that trigger onRequest', async () => {
    const user = userEvent.setup()
    const onRequest = vi.fn()
    const onClear = vi.fn()

    render(
      <HintPanel
        hint={null}
        isLoading={false}
        onRequest={onRequest}
        onClear={onClear}
      />
    )

    const chip = screen.getByRole('button', { name: 'Give me a hint' })
    expect(screen.getByRole('button', { name: 'Why is this failing?' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Which clause next?' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ask Agent' })).toBeEnabled()

    await user.click(chip)
    expect(onRequest).toHaveBeenCalledTimes(1)
  })

  it('shows thinking UI and disables the action button while loading', () => {
    render(
      <HintPanel
        hint={null}
        isLoading={true}
        onRequest={vi.fn()}
        onClear={vi.fn()}
      />
    )

    expect(screen.getByRole('button', { name: 'Thinking…' })).toBeDisabled()
    expect(screen.getByRole('status')).toHaveTextContent(/Compass Agent is analyzing/i)
    expect(screen.getByText(/Running leak-guarded analysis/i)).toBeInTheDocument()
  })

  it('renders active hint with level meter and concept, and dismisses via onClear', async () => {
    const user = userEvent.setup()
    const onRequest = vi.fn()
    const onClear = vi.fn()

    render(
      <HintPanel
        hint="Try grouping rows by department before computing the average."
        hintData={{
          hint: 'Try grouping rows by department before computing the average.',
          level: 2,
          concept: 'GROUP BY',
        }}
        isLoading={false}
        onRequest={onRequest}
        onClear={onClear}
      />
    )

    expect(
      screen.getByText('Try grouping rows by department before computing the average.')
    ).toBeInTheDocument()
    expect(screen.getByText('L2/3')).toBeInTheDocument()
    expect(screen.getByLabelText('Hint level 2 of 3')).toBeInTheDocument()
    expect(screen.getByText('GROUP BY')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next hint' })).toBeEnabled()

    await user.click(screen.getByRole('button', { name: 'Dismiss hint' }))
    expect(onClear).toHaveBeenCalledTimes(1)
  })

  it('disables requesting more hints when level 3 is unlocked', () => {
    render(
      <HintPanel
        hint="Use HAVING to filter aggregated groups."
        hintData={{
          hint: 'Use HAVING to filter aggregated groups.',
          level: 3,
          concept: 'HAVING',
        }}
        isLoading={false}
        onRequest={vi.fn()}
        onClear={vi.fn()}
      />
    )

    expect(screen.getByText('L3/3')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '3/3 Unlocked' })).toBeDisabled()
  })
})
