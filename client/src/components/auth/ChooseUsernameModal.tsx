import React, { useState } from 'react'
import { User, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth, AuthLoginResponse } from '@/context/AuthContext'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import Alert from '@/components/ui/Alert'

interface ChooseUsernameModalProps {
  isOpen: boolean
  challengeToken: string
  onSuccess: (res: AuthLoginResponse) => void
  onCancel: () => void
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (typeof err === 'object' && err !== null && 'response' in err) {
    const res = err.response
    if (typeof res === 'object' && res !== null && 'data' in res) {
      const data = res.data
      if (
        typeof data === 'object' &&
        data !== null &&
        'message' in data &&
        typeof data.message === 'string' &&
        data.message
      ) {
        return data.message
      }
    }
  }
  if (err instanceof Error && err.message) return err.message
  return fallback
}

export const ChooseUsernameModal: React.FC<ChooseUsernameModalProps> = ({
  isOpen,
  challengeToken,
  onSuccess,
  onCancel,
}) => {
  const { setUsername } = useAuth()
  const [username, setUsernameInput] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = username.trim()

    if (!trimmed) {
      setErrorMessage('Please enter a username.')
      return
    }

    if (trimmed.length < 3) {
      setErrorMessage('Username must be at least 3 characters long.')
      return
    }

    if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
      setErrorMessage('Username can only contain letters, numbers, underscores, and hyphens.')
      return
    }

    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const res = await setUsername(challengeToken, trimmed)
      toast.success('Username saved successfully')
      onSuccess(res)
    } catch (err: unknown) {
      const msg = getErrorMessage(err, 'Failed to set username')
      setErrorMessage(msg)
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title="Choose Your Username"
      description="Pick a unique developer handle for your SQL Compass profile and challenge leaderboard."
      maxWidth={400}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {errorMessage && <Alert type="error" message={errorMessage} onClose={() => setErrorMessage(null)} />}

        <Input
          label="Username"
          type="text"
          autoFocus
          value={username}
          onChange={(e) => setUsernameInput(e.target.value)}
          placeholder="your_handle"
          leftIcon={<User size={16} />}
          helperText="3-20 characters: letters, numbers, underscores, and hyphens."
          disabled={isSubmitting}
        />

        <div className="mt-1 flex gap-2.5">
          <button
            type="submit"
            disabled={isSubmitting || !username.trim()}
            className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 font-sans text-[13px] font-semibold text-brand-on transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? <Loader2 size={15} className="animate-spin" /> : <span>Set Username</span>}
          </button>

          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="cursor-pointer rounded-lg border border-border-strong bg-transparent px-4 py-2.5 font-sans text-[13px] font-medium text-text-secondary transition-colors hover:bg-subtle hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default ChooseUsernameModal
