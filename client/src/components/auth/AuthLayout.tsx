import React, { useState, useEffect, useRef } from 'react'
import { Outlet, Navigate, useNavigate, useSearchParams, Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Loader2, ArrowLeft } from 'lucide-react'
import Needle, { NeedleState } from '@/components/mascot/Needle'
import { EASE_OUT } from '@/lib/motion'
import { toast } from 'sonner'
import { useAuth, AuthLoginResponse } from '@/context/AuthContext'
import Alert from '@/components/ui/Alert'
import ChooseUsernameModal from './ChooseUsernameModal'
import TotpChallengeModal from './TotpChallengeModal'
import TotpSetupModal from './TotpSetupModal'

export interface AuthContextOutletType {
  onRequireMfa: (res: AuthLoginResponse) => void
  onRequireUsername: (challengeToken: string) => void
}

export const AuthLayout: React.FC = () => {
  const { isLoaded, isSignedIn, handleOAuthCallback } = useAuth()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const prefersReducedMotion = useReducedMotion()

  const [isBrandHovered, setIsBrandHovered] = useState(false)
  const [settledOAuthCode, setSettledOAuthCode] = useState<string | null>(null)
  const [oauthError, setOauthError] = useState<string | null>(null)
  const [googleChallengeToken, setGoogleChallengeToken] = useState<string | null>(null)
  const [mfaState, setMfaState] = useState<{
    challengeToken: string
    isSetup: boolean
    qrCodeUrl?: string
    secret?: string
    email?: string
    username?: string
  } | null>(null)

  const oauthCode = searchParams.get('code')
  const hasHandledOAuthRef = useRef(false)

  const isExchangingCode = Boolean(
    oauthCode &&
      !isSignedIn &&
      !mfaState &&
      !googleChallengeToken &&
      settledOAuthCode !== oauthCode
  )

  const needleState: NeedleState = isExchangingCode
    ? 'running'
    : oauthError
      ? 'wrong'
      : isBrandHovered
        ? 'correct'
        : 'idle'

  useEffect(() => {
    if (
      !oauthCode ||
      isSignedIn ||
      mfaState ||
      googleChallengeToken ||
      settledOAuthCode === oauthCode ||
      hasHandledOAuthRef.current
    ) {
      return
    }

    hasHandledOAuthRef.current = true
    let active = true

    handleOAuthCallback(oauthCode)
      .then((res) => {
        if (!active) return
        window.history.replaceState({}, '', window.location.pathname)
        setOauthError(null)
        setSettledOAuthCode(oauthCode)

        if (res.needsUsername && res.challengeToken) {
          setGoogleChallengeToken(res.challengeToken)
        } else if (res.mfaRequired && res.challengeToken) {
          setMfaState({
            challengeToken: res.challengeToken,
            isSetup: !!res.mfaSetupRequired,
            qrCodeUrl: res.qrCodeUrl,
            secret: res.secret,
            email: res.email,
            username: res.username,
          })
        } else {
          toast.success('Signed in with Google')
          navigate('/dashboard', { replace: true })
        }
      })
      .catch((err: unknown) => {
        if (!active) return
        hasHandledOAuthRef.current = false
        const msg = err instanceof Error ? err.message : String(err)
        setSettledOAuthCode(oauthCode)
        setOauthError(`Google authentication failed: ${msg}`)
      })

    return () => {
      active = false
    }
  }, [oauthCode, isSignedIn, mfaState, googleChallengeToken, settledOAuthCode, handleOAuthCallback, navigate])

  if (!isLoaded) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas px-4">
        <div className="flex items-center gap-2.5 font-mono text-xs text-text-muted">
          <Loader2 size={14} className="animate-spin text-brand" />
          <span>Loading authentication...</span>
        </div>
      </div>
    )
  }

  if (isSignedIn && !isExchangingCode && !mfaState && !googleChallengeToken) {
    return <Navigate to="/dashboard" replace />
  }

  const handleRequireMfa = (res: AuthLoginResponse) => {
    if (res.mfaRequired && res.challengeToken) {
      setMfaState({
        challengeToken: res.challengeToken,
        isSetup: !!res.mfaSetupRequired,
        qrCodeUrl: res.qrCodeUrl,
        secret: res.secret,
        email: res.email,
        username: res.username,
      })
    }
  }

  const handleRequireUsername = (challengeToken: string) => {
    setGoogleChallengeToken(challengeToken)
  }

  const enterInitial = prefersReducedMotion
    ? false
    : { opacity: 0, transform: 'translateY(12px)' }
  const enterAnimate = { opacity: 1, transform: 'translateY(0px)' }

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden bg-canvas text-text-primary">
      {/* Subtle Ambient Copper Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 -top-48 z-0 mx-auto h-[520px] max-w-[920px] rounded-full bg-brand-muted opacity-60 blur-3xl"
      />

      {/* Minimal Masked Hairline Grid Texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 text-text-primary opacity-[0.03]"
        style={{
          backgroundImage: 'radial-gradient(currentColor 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          maskImage: 'radial-gradient(ellipse 80% 65% at 50% 20%, black 15%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 65% at 50% 20%, black 15%, transparent 80%)',
        }}
      />

      {/* Top Navigation */}
      <header className="relative z-10 mx-auto flex w-full max-w-[1160px] items-center justify-between px-5 py-5 sm:px-8">
        <Link
          to="/"
          onMouseEnter={() => setIsBrandHovered(true)}
          onMouseLeave={() => setIsBrandHovered(false)}
          onFocus={() => setIsBrandHovered(true)}
          onBlur={() => setIsBrandHovered(false)}
          className="inline-flex items-center gap-2.5 rounded-md px-1 py-0.5 text-text-primary no-underline transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <Needle state={needleState} size={24} />
          <span className="font-display text-[15px] font-semibold tracking-tight text-text-primary">
            SQL Compass
          </span>
        </Link>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-sans text-xs font-medium text-text-secondary no-underline transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <ArrowLeft size={13} />
          <span>Back to SQL Compass</span>
        </Link>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1040px] flex-1 items-center px-5 py-8 sm:px-8 lg:py-12">
        <div className="grid w-full items-center gap-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-16">
          {/* Desktop Editorial Panel */}
          <motion.div
            initial={enterInitial}
            animate={enterAnimate}
            transition={{ duration: 0.4, ease: EASE_OUT }}
            className="hidden lg:flex lg:flex-col lg:justify-center"
          >
            <div className="mb-5 inline-flex items-center gap-2 self-start rounded-full border border-border bg-card px-3 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
              <span className="font-mono text-[11px] font-medium tracking-[0.06em] text-text-secondary">
                PostgreSQL 16 workspace
              </span>
            </div>

            <p className="max-w-[14ch] font-serif text-[clamp(2.5rem,4vw,3.5rem)] leading-[1.05] font-normal tracking-[-0.025em] text-text-primary">
              See every clause run.
            </p>

            <p className="mt-4 max-w-[42ch] font-sans text-[15px] leading-[1.6] text-text-secondary">
              Practice real SQL challenges in your browser with live EXPLAIN plans and graduated hints that guide you without spoiling the query.
            </p>

            {/* Quiet Query Preview Card */}
            <div className="mt-8 max-w-[420px] overflow-hidden rounded-xl border border-border bg-card">
              <div className="flex items-center justify-between border-b border-border-subtle px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
                  <span className="font-mono text-[11px] text-text-secondary">
                    explain.sql
                  </span>
                </div>
                <span className="font-mono text-[10px] font-medium tracking-[0.08em] text-brand">
                  EXPLAIN ANALYZE
                </span>
              </div>

              <pre className="overflow-x-auto px-4 py-4 font-mono text-[12.5px] leading-[1.65] text-text-secondary">
                <code>
                  <span className="text-brand">SELECT</span>{' '}
                  <span className="text-text-primary">customer_id</span>,{' '}
                  <span className="text-text-primary">total</span>
                  {'\n'}
                  <span className="text-brand">FROM</span>{' '}
                  <span className="text-text-primary">orders</span>
                  {'\n'}
                  <span className="text-brand">WHERE</span>{' '}
                  <span className="text-text-primary">status</span> ={' '}
                  <span className="text-text-secondary">&apos;paid&apos;</span>
                  {'\n'}
                  <span className="text-brand">ORDER BY</span>{' '}
                  <span className="text-text-primary">total</span>{' '}
                  <span className="text-brand">DESC</span>{' '}
                  <span className="text-brand">LIMIT</span>{' '}
                  <span className="text-text-primary">10</span>;
                </code>
              </pre>

              <div className="flex items-center justify-between border-t border-border-subtle px-4 py-2.5 font-mono text-[11px]">
                <span className="text-text-secondary">Index Scan on orders_status_idx</span>
                <span className="tabular-nums text-brand">0.42 ms</span>
              </div>
            </div>
          </motion.div>

          {/* Auth Card Column */}
          <motion.div
            initial={enterInitial}
            animate={enterAnimate}
            transition={{ duration: 0.4, delay: prefersReducedMotion ? 0 : 0.06, ease: EASE_OUT }}
            className="mx-auto w-full max-w-[420px] lg:mx-0"
          >
            {/* Mobile Compact Headline */}
            <p className="mb-6 text-center font-serif text-[clamp(1.75rem,6vw,2.15rem)] leading-[1.1] font-normal tracking-[-0.02em] text-text-primary lg:hidden">
              See every clause run.
            </p>

            {oauthError && (
              <div className="mb-4">
                <Alert type="error" message={oauthError} onClose={() => setOauthError(null)} />
              </div>
            )}

            {isExchangingCode ? (
              <div className="rounded-xl border border-border bg-card px-8 py-10 text-center">
                <div className="mx-auto mb-4 flex justify-center">
                  <Needle state="running" size={32} />
                </div>
                <p className="font-sans text-sm font-medium text-text-primary">
                  Verifying Google account...
                </p>
                <p className="mt-1.5 font-mono text-[11px] text-text-muted">
                  Completing secure sign-in
                </p>
              </div>
            ) : (
              <Outlet
                context={{
                  onRequireMfa: handleRequireMfa,
                  onRequireUsername: handleRequireUsername,
                }}
              />
            )}
          </motion.div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 mx-auto flex w-full max-w-[1160px] flex-col items-center justify-between gap-2 px-5 py-5 text-xs text-text-muted sm:flex-row sm:px-8">
        <span className="font-sans">© {new Date().getFullYear()} SQL Compass</span>
        <div className="flex items-center gap-5">
          <Link
            to="/privacy"
            className="rounded-sm no-underline transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Privacy
          </Link>
          <Link
            to="/terms"
            className="rounded-sm no-underline transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Terms
          </Link>
        </div>
      </footer>

      {/* Choose Username Modal */}
      {googleChallengeToken && (
        <ChooseUsernameModal
          isOpen={!!googleChallengeToken}
          challengeToken={googleChallengeToken}
          onSuccess={(res) => {
            setGoogleChallengeToken(null)
            if (res.mfaRequired && res.challengeToken) {
              handleRequireMfa(res)
            } else {
              navigate('/dashboard', { replace: true })
            }
          }}
          onCancel={() => setGoogleChallengeToken(null)}
        />
      )}

      {/* TOTP Challenge Modal */}
      {mfaState && !mfaState.isSetup && (
        <TotpChallengeModal
          isOpen={!!mfaState}
          challengeToken={mfaState.challengeToken}
          username={mfaState.username}
          email={mfaState.email}
          onSuccess={() => {
            setMfaState(null)
            navigate('/dashboard', { replace: true })
          }}
          onCancel={() => setMfaState(null)}
        />
      )}

      {/* TOTP Setup Modal */}
      {mfaState && mfaState.isSetup && (
        <TotpSetupModal
          isOpen={!!mfaState}
          challengeToken={mfaState.challengeToken}
          qrCodeUrl={mfaState.qrCodeUrl}
          secret={mfaState.secret}
          username={mfaState.username}
          email={mfaState.email}
          onSuccess={() => {
            setMfaState(null)
            navigate('/dashboard', { replace: true })
          }}
          onCancel={() => setMfaState(null)}
        />
      )}
    </div>
  )
}

export default AuthLayout
