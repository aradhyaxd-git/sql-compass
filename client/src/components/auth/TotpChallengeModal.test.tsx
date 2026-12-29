import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import TotpChallengeModal from '@/components/auth/TotpChallengeModal'

const verify2FALoginMock = vi.fn().mockResolvedValue(undefined)

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({ verify2FALogin: verify2FALoginMock }),
}))

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

describe('TotpChallengeModal', () => {
  it('preserves all 6 digits when pasting a spaced code like "123 456"', async () => {
    render(
      <TotpChallengeModal
        isOpen={true}
        challengeToken="tok"
        email="user@example.com"
        onSuccess={vi.fn()}
        onCancel={vi.fn()}
      />
    )

    const input = screen.getByLabelText(/verification code/i) as HTMLInputElement
    fireEvent.paste(input, { clipboardData: { getData: () => '123 456' } })
    expect(input.value).toBe('123456')
    await waitFor(() => expect(verify2FALoginMock).toHaveBeenCalledWith('tok', '123456'))
  })
})
