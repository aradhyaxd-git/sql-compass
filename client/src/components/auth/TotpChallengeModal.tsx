import React, { useState } from 'react'
import { KeyRound, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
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
      toast.success('Signed in successfully')
      onSuccess()
    } catch (err: unknown) {
      const msg = getErrorMessage(err, 'Invalid 2FA code')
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
    const cleaned = raw.replace(/\D/g, '').slice(0, 6)
    setCode(cleaned)
    if (cleaned.length === 6) {
      void submitCode(cleaned)
    }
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

        <Input
          label="Verification Code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          value={code}
          onChange={(e) => handleCodeChange(e.target.value)}
          onPaste={(e) => {
            const pasted = e.clipboardData.getData('text')
            if (pasted) {
              e.preventDefault()
              handleCodeChange(pasted)
            }
          }}
          placeholder="000000"
          leftIcon={<KeyRound size={16} />}
          className="text-center font-mono text-lg tracking-[0.25em]"
          disabled={isSubmitting}
        />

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
