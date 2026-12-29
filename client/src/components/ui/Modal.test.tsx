import { describe, it, expect } from 'vitest'
import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Modal from '@/components/ui/Modal'

function Harness() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>Open modal</button>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Test modal">
        <button type="button">First inside</button>
        <button type="button">Last inside</button>
      </Modal>
    </>
  )
}

describe('Modal focus management', () => {
  it('traps Tab focus inside the modal and restores focus to trigger on close', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    const trigger = screen.getByRole('button', { name: 'Open modal' })
    await user.click(trigger)

    const lastBtn = screen.getByRole('button', { name: 'Last inside' })
    lastBtn.focus()
    await user.tab()

    // Focus must wrap back inside the dialog, not escape to document.body or trigger.
    const dialog = screen.getByRole('dialog')
    expect(dialog.contains(document.activeElement)).toBe(true)

    await user.keyboard('{Escape}')
    expect(document.activeElement).toBe(trigger)
  })
})
