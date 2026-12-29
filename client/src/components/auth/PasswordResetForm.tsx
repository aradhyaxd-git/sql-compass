import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Lock, KeyRound, Loader2, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import Input from '@/components/ui/Input'
import Alert from '@/components/ui/Alert'
import PasswordStrengthMeter from '@/components/ui/PasswordStrengthMeter'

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

export const PasswordResetForm: React.FC = () => {
  const { requestPasswordReset, completePasswordReset } = useAuth()
  const navigate = useNavigate()

  // Steps: 'request' | 'verify' | 'success'
  const [step, setStep] = useState<'request' | 'verify' | 'success'>('request')
  const [username, setUsername] = useState('')
  const [challengeToken, setChallengeToken] = useState<string | null>(null)
  const [totpCode, setTotpCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username.trim()) {
      setErrorMessage('Please enter your username.')
      return
    }

    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const res = await requestPasswordReset(username.trim())
      setChallengeToken(res.challengeToken)
      setStep('verify')
      toast.success('Account found. Enter your 2FA code to reset password.')
    } catch (err: unknown) {
      setErrorMessage(getErrorMessage(err, 'Failed to initiate password reset'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!challengeToken) {
      setErrorMessage('Session expired. Please request reset again.')
      setStep('request')
      return
    }

    if (totpCode.length !== 6) {
      setErrorMessage('Please enter the 6-digit authenticator code.')
      return
    }

    if (newPassword.length < 8) {
      setErrorMessage('New password must be at least 8 characters long.')
      return
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.')
      return
    }

    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      await completePasswordReset(challengeToken, totpCode, newPassword)
      setStep('success')
      toast.success('Password reset successfully')
    } catch (err: unknown) {
      setErrorMessage(getErrorMessage(err, 'Failed to reset password'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
      <div className="mb-5.5 text-center">
        <h1 className="mb-1.5 font-display text-[22px] font-bold tracking-tight text-text-primary">
          {step === 'success' ? 'Password Reset' : 'Reset Password'}
        </h1>
        <p className="font-sans text-[13px] text-text-muted">
          {step === 'request'
            ? 'Enter your username or email address to begin 2FA-secured recovery.'
            : step === 'verify'
              ? 'Enter your 6-digit authenticator code and choose a new password.'
              : 'Your password has been securely updated.'}
        </p>
      </div>

      {errorMessage && (
        <div className="mb-4.5">
          <Alert type="error" message={errorMessage} onClose={() => setErrorMessage(null)} />
        </div>
      )}

      {step === 'request' && (
        <form onSubmit={handleRequestSubmit} className="flex flex-col gap-4">
          <Input
            label="Username or Email"
            type="text"
            autoFocus
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your username or email"
            leftIcon={<User size={16} />}
            disabled={isSubmitting}
          />

          <button
            type="submit"
            disabled={isSubmitting || !username.trim()}
            className="mt-1 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 font-sans text-[13px] font-semibold text-brand-on transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <>
                <span>Continue</span>
                <ArrowRight size={15} />
              </>
            )}
          </button>
        </form>
      )}

      {step === 'verify' && (
        <form onSubmit={handleVerifySubmit} className="flex flex-col gap-3.5">
          <Input
            label="Authenticator Code"
            type="text"
            inputMode="numeric"
            maxLength={6}
            autoFocus
            value={totpCode}
            onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
            placeholder="000000"
            leftIcon={<KeyRound size={16} />}
            className="text-center font-mono text-base tracking-[0.2em]"
            disabled={isSubmitting}
          />

          <Input
            label="New Password"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="At least 8 characters"
            leftIcon={<Lock size={16} />}
            disabled={isSubmitting}
          />

          <PasswordStrengthMeter password={newPassword} />

          <Input
            label="Confirm New Password"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter password"
            leftIcon={<Lock size={16} />}
            disabled={isSubmitting}
          />

          <div className="mt-1.5 flex gap-2.5">
            <button
              type="submit"
              disabled={isSubmitting || totpCode.length !== 6 || !newPassword}
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 font-sans text-[13px] font-semibold text-brand-on transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <span>Reset Password</span>}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep('request')
                setTotpCode('')
                setNewPassword('')
                setConfirmPassword('')
                setErrorMessage(null)
              }}
              disabled={isSubmitting}
              className="cursor-pointer rounded-lg border border-border-strong bg-transparent px-4 py-2.5 font-sans text-[13px] font-medium text-text-secondary transition-colors hover:bg-subtle hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60"
            >
              Back
            </button>
          </div>
        </form>
      )}

      {step === 'success' && (
        <div className="py-3 text-center">
          <div className="mx-auto mb-4 flex h-12.5 w-12.5 items-center justify-center rounded-full border border-brand-border bg-online-bg text-online">
            <CheckCircle2 size={26} />
          </div>
          <p className="mb-5 font-sans text-[13px] text-text-secondary">
            Your credentials have been updated. You can now log into your account using your new password.
          </p>

          <button
            type="button"
            onClick={() => navigate('/auth/login')}
            className="w-full cursor-pointer rounded-lg bg-brand px-4 py-2.5 font-sans text-[13px] font-semibold text-brand-on transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Go to Sign In
          </button>
        </div>
      )}

      {/* Return to Sign In */}
      {step !== 'success' && (
        <div className="mt-5.5 text-center">
          <Link
            to="/auth/login"
            className="inline-flex items-center gap-1.5 rounded-sm font-sans text-[13px] text-text-muted no-underline transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <ArrowLeft size={14} />
            <span>Return to Sign In</span>
          </Link>
        </div>
      )}
    </div>
  )
}

export default PasswordResetForm
