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
  const [searchParams, setSearchParams] = useSearchParams()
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
  const handledCodesRef = useRef<Set<string>>(new Set())
  const isMountedRef = useRef(true)

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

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
      handledCodesRef.current.has(oauthCode)
    ) {
      return
    }

    handledCodesRef.current.add(oauthCode)

    // Remove single-use OAuth code from URL immediately so a refresh cannot replay it
    setSearchParams({}, { replace: true })

    handleOAuthCallback(oauthCode)
      .then((res) => {
        if (!isMountedRef.current) return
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
        if (!isMountedRef.current) return
        const axiosLike = err as {
          response?: { data?: { message?: string; requestId?: string }; headers?: Record<string, string> }
          message?: string
        }
        const serverMessage = axiosLike?.response?.data?.message
        const requestId =
          axiosLike?.response?.data?.requestId ||
          axiosLike?.response?.headers?.['x-request-id']
        const msg =
          serverMessage || (err instanceof Error ? err.message : String(err))
        const refSuffix = requestId ? ` (Ref: ${requestId})` : ''
        setSettledOAuthCode(oauthCode)
        setOauthError(`Google authentication failed: ${msg}${refSuffix}`)
      })
  }, [oauthCode, isSignedIn, mfaState, googleChallengeToken, settledOAuthCode, handleOAuthCallback, navigate, setSearchParams])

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
      <main className="relative z-10 mx-auto flex w-full max-w-[460px] flex-1 flex-col items-center justify-center px-5 py-10 sm:py-14">
        <div className="w-full">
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
