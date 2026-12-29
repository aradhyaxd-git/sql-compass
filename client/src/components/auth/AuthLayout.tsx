import React, { useState, useEffect, useRef } from 'react'
import { Outlet, Navigate, useNavigate, useSearchParams, Link } from 'react-router-dom'
import { Loader2, ArrowLeft } from 'lucide-react'
import Needle from '@/components/mascot/Needle'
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

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-canvas px-4 py-8">
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-48 left-1/2 h-[560px] w-[560px] -translate-x-1/2 rounded-full bg-brand-muted opacity-70 blur-3xl"
      />

      {/* Brand Header */}
      <Link
        to="/"
        className="relative z-10 mb-7 inline-flex items-center gap-2.5 rounded-md px-1 py-0.5 text-text-primary no-underline transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <Needle state="idle" size={26} />
        <span className="font-display text-lg font-semibold tracking-tight text-text-primary">
          SQL Compass
        </span>
      </Link>

      {/* Main Outlet Container */}
      <div className="relative z-10 w-full max-w-[420px]">
        {oauthError && (
          <div className="mb-4">
            <Alert type="error" message={oauthError} onClose={() => setOauthError(null)} />
          </div>
        )}

        {isExchangingCode ? (
          <div className="rounded-xl border border-border bg-card px-8 py-10 text-center">
            <Loader2 size={28} className="mx-auto mb-4 animate-spin text-brand" />
            <p className="font-sans text-sm text-text-secondary">
              Verifying Google account...
            </p>
          </div>
        ) : (
          <Outlet context={{ onRequireMfa: handleRequireMfa, onRequireUsername: handleRequireUsername }} />
        )}
      </div>

      {/* Footer Navigation Link */}
      <div className="relative z-10 mt-6 text-center">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 font-sans text-xs text-text-muted no-underline transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <ArrowLeft size={13} />
          <span>Back to SQL Compass</span>
        </Link>
      </div>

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
