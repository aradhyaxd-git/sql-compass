import React, { useState } from 'react'
import { KeyRound, Loader2, Copy, Check } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import Alert from '@/components/ui/Alert'

interface TotpSetupModalProps {
  isOpen: boolean
  challengeToken: string
  qrCodeUrl?: string
  secret?: string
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

export const TotpSetupModal: React.FC<TotpSetupModalProps> = ({
  isOpen,
  challengeToken,
  qrCodeUrl,
  secret,
  username,
  email,
  onSuccess,
  onCancel,
}) => {
  const { confirm2FASetupWithChallenge } = useAuth()
  const [code, setCode] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [copiedSecret, setCopiedSecret] = useState(false)

  const handleCopySecret = () => {
    if (secret) {
      navigator.clipboard.writeText(secret)
      setCopiedSecret(true)
      toast.success('Secret key copied to clipboard')
      setTimeout(() => setCopiedSecret(false), 2000)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (code.length !== 6) {
      setErrorMessage('Please enter a 6-digit code.')
      return
    }

    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      await confirm2FASetupWithChallenge(challengeToken, code)
      toast.success('Two-factor authentication configured successfully')
      onSuccess()
    } catch (err: unknown) {
      const msg = getErrorMessage(err, 'Invalid 2FA code')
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
      title="Set Up Two-Factor Authentication"
      description={`2FA is required for all SQL Compass accounts. Scan this QR code with Google Authenticator, Authy, or 1Password${username || email ? ` to protect ${username || email}` : ''}.`}
      maxWidth={440}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {errorMessage && <Alert type="error" message={errorMessage} onClose={() => setErrorMessage(null)} />}

        {/* QR Code Container (white backing required for scanner contrast in dark mode) */}
        <div className="flex justify-center">
          <div className="inline-block rounded-lg border border-border bg-white p-3 shadow-sm">
            {qrCodeUrl ? (
              <img src={qrCodeUrl} alt="2FA QR Code" className="block h-[148px] w-[148px]" />
            ) : (
              <div className="flex h-[148px] w-[148px] items-center justify-center text-xs text-text-muted">
                <Loader2 size={24} className="animate-spin text-brand" />
              </div>
            )}
          </div>
        </div>

        {/* Secret Key Display */}
        {secret && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <code className="rounded-md border border-border bg-subtle px-2.5 py-1.5 font-mono text-xs tracking-wider text-brand">
              {secret}
            </code>
            <button
              type="button"
              onClick={handleCopySecret}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border-strong bg-elevated px-2.5 py-1.5 font-sans text-xs font-medium text-text-secondary transition-colors hover:bg-subtle hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {copiedSecret ? <Check size={13} className="text-online" /> : <Copy size={13} />}
              <span>{copiedSecret ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        )}

        <Input
          label="Verification Code"
          type="text"
          inputMode="numeric"
          maxLength={6}
          autoFocus
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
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
            {isSubmitting ? <Loader2 size={15} className="animate-spin" /> : <span>Confirm & Activate</span>}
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

export default TotpSetupModal
