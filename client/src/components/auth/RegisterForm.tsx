import React, { useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { User, Lock, Mail, Loader2, ArrowRight } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { AuthContextOutletType } from './AuthLayout'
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

export const RegisterForm: React.FC = () => {
  const { signUp, signInWithGoogle } = useAuth()
  const { onRequireMfa } = useOutletContext<AuthContextOutletType>()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const prefersReducedMotion = useReducedMotion()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!name.trim() || !username.trim() || !email.trim() || !password) {
      setErrorMessage('All fields are required.')
      return
    }

    if (username.trim().length < 3) {
      setErrorMessage('Username must be at least 3 characters long.')
      return
    }

    if (!/^[a-zA-Z0-9_-]+$/.test(username.trim())) {
      setErrorMessage('Username can only contain letters, numbers, underscores, and hyphens.')
      return
    }

    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.')
      return
    }

    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const res = await signUp(name.trim(), username.trim(), email.trim(), password)
      if (res.mfaRequired && res.challengeToken) {
        onRequireMfa(res)
      } else {
        toast.success('Account created successfully')
        navigate('/dashboard', { replace: true })
      }
    } catch (err: unknown) {
      setErrorMessage(getErrorMessage(err, 'Registration failed'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle()
    } catch (err: unknown) {
      setErrorMessage(getErrorMessage(err, 'Failed to initiate Google authentication'))
    }
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
      <div className="mb-5.5 text-center">
        <h1 className="mb-1.5 font-display text-[22px] font-bold tracking-tight text-text-primary">
          Create Account
        </h1>
        <p className="font-sans text-[13px] text-text-muted">
          Join SQL Compass and start solving real-world database challenges.
        </p>
      </div>

      <AnimatePresence initial={false}>
        {errorMessage && (
          <motion.div
            key="register-error"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.99 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.12 }
                : { duration: 0.18, ease: [0.23, 1, 0.32, 1] }
            }
            className="mb-4.5"
          >
            <Alert type="error" message={errorMessage} onClose={() => setErrorMessage(null)} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Google Sign In Button */}
      <button
        type="button"
        onClick={handleGoogleSignIn}
        className="mb-5 flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-border-strong bg-elevated px-4 py-2.5 font-sans text-[13px] font-semibold text-text-primary transition-[background-color,border-color,transform] duration-[120ms] ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-subtle active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 motion-reduce:active:scale-100"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
          />
        </svg>
        <span>Continue with Google</span>
      </button>

      {/* Divider */}
      <div className="mb-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <span className="font-mono text-xs text-text-muted">OR</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        <Input
          label="Full Name"
          type="text"
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ada Lovelace"
          leftIcon={<User size={16} />}
          disabled={isSubmitting}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
        />

        <Input
          label="Username"
          type="text"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="ada_lovelace"
          leftIcon={<User size={16} />}
          helperText="3-20 characters: letters, numbers, underscores, and hyphens."
          disabled={isSubmitting}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
        />

        <Input
          label="Email Address"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="ada@example.com"
          leftIcon={<Mail size={16} />}
          disabled={isSubmitting}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
        />

        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 8 characters"
          leftIcon={<Lock size={16} />}
          disabled={isSubmitting}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
        />

        <PasswordStrengthMeter password={password} />

        <motion.button
          type="submit"
          disabled={isSubmitting}
          whileTap={prefersReducedMotion || isSubmitting ? undefined : { scale: 0.985 }}
          transition={{ duration: 0.1, ease: [0.23, 1, 0.32, 1] }}
          className="mt-1.5 flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-brand px-4 py-2.5 font-sans text-[13px] font-semibold text-brand-on transition-[background-color,opacity] duration-[120ms] hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-60"
        >
          <AnimatePresence mode="wait" initial={false}>
            {isSubmitting ? (
              <motion.span
                key="submitting"
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.14, ease: [0.23, 1, 0.32, 1] }}
                className="inline-flex items-center gap-2"
              >
                <Loader2 size={15} className="animate-spin" />
                <span>Creating account…</span>
              </motion.span>
            ) : (
              <motion.span
                key="idle"
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.14, ease: [0.23, 1, 0.32, 1] }}
                className="inline-flex items-center gap-2"
              >
                <span>Create Account</span>
                <ArrowRight size={15} />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </form>

      <div className="mt-5.5 text-center">
        <p className="font-sans text-[13px] text-text-muted">
          Already have an account?{' '}
          <Link
            to="/auth/login"
            className="rounded-sm font-semibold text-brand no-underline transition-colors hover:text-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}

export default RegisterForm
