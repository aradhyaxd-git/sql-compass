import React, { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import Modal from '@/components/ui/Modal'
import CodeSlots, { type CodeSlotsStatus } from '@/components/ui/CodeSlots'
import Alert from '@/components/ui/Alert'

interface TotpChallengeModalProps {
  isOpen: boolean
  challengeToken: string
  username?: string
  email?: string
  onSuccess: () => void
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

export const TotpChallengeModal: React.FC<TotpChallengeModalProps> = ({
  isOpen,
  challengeToken,
  username,
  email,
  onSuccess,
  onCancel,
}) => {
  const { verify2FALogin } = useAuth()
  const [code, setCode] = useState('')
  const [slotStatus, setSlotStatus] = useState<CodeSlotsStatus>('idle')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const submitCode = async (rawCode: string) => {
    if (rawCode.length !== 6 || isSubmitting) {
      if (rawCode.length !== 6) setErrorMessage('Please enter a 6-digit code.')
      return
    }

    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      await verify2FALogin(challengeToken, rawCode)
      setSlotStatus('success')
      toast.success('Signed in successfully')
      onSuccess()
    } catch (err: unknown) {
      const msg = getErrorMessage(err, 'Invalid 2FA code')
      setSlotStatus('error')
      setErrorMessage(msg)
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await submitCode(code)
  }

  const handleCodeChange = (raw: string) => {
    if (slotStatus === 'error') setSlotStatus('idle')
    const cleaned = raw.replace(/\D/g, '').slice(0, 6)
    setCode(cleaned)
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title="Two-Factor Authentication"
      description={`Enter the 6-digit verification code from your authenticator app for ${username || email || 'your account'}.`}
      maxWidth={400}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {errorMessage && <Alert type="error" message={errorMessage} onClose={() => setErrorMessage(null)} />}

        <div className="flex flex-col items-center gap-2 py-1">
          <CodeSlots
            length={6}
            value={code}
            status={slotStatus}
            autoFocus
            disabled={isSubmitting}
            ariaLabel="Verification Code"
            onChange={handleCodeChange}
            onComplete={(completed) => {
              void submitCode(completed)
            }}
          />
        </div>

        <div className="mt-1 flex gap-2.5">
          <button
            type="submit"
            disabled={isSubmitting || code.length !== 6}
            className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 font-sans text-[13px] font-semibold text-brand-on transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? <Loader2 size={15} className="animate-spin" /> : <span>Verify & Continue</span>}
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

export default TotpChallengeModal
