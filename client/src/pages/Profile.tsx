import { useMemo, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import {
  Compass,
  Award,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Terminal,
  Shield,
  ShieldCheck,
  KeyRound,
  Loader2,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
} from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import UserAvatar from '@/components/ui/UserAvatar'
import { ProfileSkeleton } from '@/components/ui/Skeleton'
import Alert from '@/components/ui/Alert'
import Input from '@/components/ui/Input'
import { toast } from 'sonner'
import { useUserStats, useAttemptHistory } from '@/hooks/useProfile'
import { RANKS as SHARED_RANKS } from '@/constants/ranks'
import { cn } from '@/lib/cn'

const RANKS = SHARED_RANKS.map((r) => ({ label: r.name, xpMin: r.minXP }))

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string
  value: string
  icon: typeof CheckCircle2
}) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-border bg-card px-5 py-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-muted text-brand">
        <Icon size={18} />
      </div>
      <div className="min-w-0">
        <div className="text-xs font-medium text-text-muted">{label}</div>
        <div className="font-display text-2xl font-semibold tracking-tight text-text-primary tabular-nums">
          {value}
        </div>
      </div>
    </div>
  )
}

export default function Profile() {
  const { user, isLoaded, signOut, setup2FA, confirm2FA } = useAuth()
  const navigate = useNavigate()
  const { data: stats, isLoading: statsLoading } = useUserStats()
  const { data: attempts } = useAttemptHistory()

  const [isSettingUp2FA, setIsSettingUp2FA] = useState(false)
  const [setupData, setSetupData] = useState<{ secret: string; qrCodeUrl: string } | null>(null)
  const [setupCode, setSetupCode] = useState('')
  const [is2FASubmitting, setIs2FASubmitting] = useState(false)
  const [twoFactorMessage, setTwoFactorMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)
  const [copiedSecret, setCopiedSecret] = useState(false)
  const [showSecuritySettings, setShowSecuritySettings] = useState(false)

  const activityByDay = useMemo(() => {
    if (!attempts || attempts.length === 0) return []
    const buckets = new Map<string, { day: string; matched: number; differs: number; sortKey: number }>()
    for (const attempt of attempts) {
      const date = new Date(attempt.executedAt)
      const key = date.toISOString().slice(0, 10)
      const label = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
      const entry = buckets.get(key) ?? { day: label, matched: 0, differs: 0, sortKey: date.getTime() }
      if (attempt.status === 'success') entry.matched += 1
      else entry.differs += 1
      buckets.set(key, entry)
    }
    return Array.from(buckets.values())
      .sort((a, b) => a.sortKey - b.sortKey)
      .slice(-10)
  }, [attempts])

  const handleSignOut = async () => {
    await signOut()
    toast.success('Signed out successfully')
    navigate('/')
  }

  const handleStartSetup2FA = async () => {
    setTwoFactorMessage(null)
    setIs2FASubmitting(true)
    try {
      const data = await setup2FA()
      setSetupData(data)
      setIsSettingUp2FA(true)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to start 2FA setup'
      setTwoFactorMessage({ type: 'error', text: msg })
      toast.error(msg)
    } finally {
      setIs2FASubmitting(false)
    }
  }

  const handleConfirm2FA = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!setupCode) return
    setIs2FASubmitting(true)
    setTwoFactorMessage(null)
    try {
      await confirm2FA(setupCode)
      setTwoFactorMessage({
        type: 'success',
        text: 'Two-factor authentication enabled successfully.',
      })
      toast.success('Two-factor authentication enabled')
      setIsSettingUp2FA(false)
      setSetupData(null)
      setSetupCode('')
    } catch (err: unknown) {
      const maybeAxios = err as { response?: { data?: { message?: string } } }
      const msg =
        maybeAxios?.response?.data?.message ||
        (err instanceof Error ? err.message : 'Invalid 2FA code')
      setTwoFactorMessage({ type: 'error', text: msg })
      toast.error(msg)
    } finally {
      setIs2FASubmitting(false)
    }
  }

  const handleCopySecret = () => {
    if (setupData?.secret) {
      navigator.clipboard?.writeText(setupData.secret).catch(() => {})
      setCopiedSecret(true)
      window.setTimeout(() => setCopiedSecret(false), 1800)
    }
  }

  if (!isLoaded || statsLoading) {
    return (
      <>
        <Navbar />
        <ProfileSkeleton />
        <Footer />
      </>
    )
  }

  const currentRank = RANKS[stats?.rank?.index ?? 0] || RANKS[0]
  const xpCurrentLevel = stats?.totalXP ?? 0
  const xpNextLevel = stats?.rank.nextXP ?? xpCurrentLevel + 500
  const xpProgress = Math.min(1, Math.max(0, xpCurrentLevel / Math.max(1, xpNextLevel)))

  return (
    <>
      <Navbar />
      <main className="flex min-h-screen flex-col bg-canvas pt-[54px] transition-colors">
        {/* Header */}
        <header className="border-b border-border bg-card px-6 py-8">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <UserAvatar
                imageUrl={user?.imageUrl}
                name={user?.fullName || user?.firstName}
                size={56}
                shape="rounded"
              />
              <div>
                <div className="mb-1.5 flex flex-wrap items-center gap-2.5">
                  <h1 className="font-display text-xl font-semibold tracking-tight text-text-primary">
                    {user?.fullName ?? user?.primaryEmailAddress?.emailAddress ?? 'Progress'}
                  </h1>
                  {user?.username && (
                    <span className="rounded-md border border-brand-border bg-brand-muted px-2 py-0.5 font-mono text-xs font-medium text-brand">
                      @{user.username}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-brand-border bg-brand-muted px-2.5 py-0.5 font-mono text-xs font-medium text-brand">
                    <Compass size={13} />
                    {currentRank.label}
                  </span>
                  {user?.role === 'admin' && (
                    <span className="rounded-md border border-warning/30 bg-warning-bg px-2 py-0.5 font-mono text-xs font-semibold text-warning">
                      Admin
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-subtle px-3.5 py-2 text-xs font-medium text-danger transition-colors hover:border-danger"
            >
              <LogOut size={14} />
              <span>Sign out</span>
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-6 py-8">
          {/* Stats */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              label="Challenges solved"
              value={String(stats?.missionsCompleted ?? 0)}
              icon={CheckCircle2}
            />
            <StatCard
              label="Queries executed"
              value={String(stats?.queriesExecuted ?? 0)}
              icon={Terminal}
            />
            <StatCard label="Total XP" value={`${stats?.totalXP ?? 0} XP`} icon={Award} />
          </div>

          {/* XP bar */}
          <section className="rounded-xl border border-border bg-card p-5">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-medium text-text-muted">Experience progress</span>
              <span className="font-mono text-xs font-semibold text-brand tabular-nums">
                {xpCurrentLevel} / {xpNextLevel} XP
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-subtle">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: xpProgress }}
                transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
                className="h-full w-full origin-left rounded-full bg-brand"
              />
            </div>
          </section>

          {/* Real attempt activity chart (only when real attempts exist) */}
          {activityByDay.length > 0 && (
            <section className="rounded-xl border border-border bg-card p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-sm font-semibold text-text-primary">
                  Recent activity
                </h2>
                <div className="flex items-center gap-4 text-xs text-text-secondary">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-brand" />
                    Matched
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-danger/80" />
                    Differs
                  </span>
                </div>
              </div>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activityByDay} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                    <XAxis
                      dataKey="day"
                      tick={{ fill: 'var(--text-muted)', fontSize: 12, fontFamily: 'var(--font-mono)' }}
                      axisLine={{ stroke: 'var(--border-default)' }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: 'var(--text-muted)', fontSize: 12, fontFamily: 'var(--font-mono)' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: 'var(--bg-subtle)' }}
                      contentStyle={{
                        backgroundColor: 'var(--bg-elevated)',
                        border: '1px solid var(--border-default)',
                        borderRadius: 8,
                        fontSize: 12,
                        fontFamily: 'var(--font-mono)',
                        color: 'var(--text-primary)',
                      }}
                    />
                    <Bar dataKey="matched" name="Matched" stackId="a" fill="var(--brand-primary)" radius={[0, 0, 3, 3]} />
                    <Bar dataKey="differs" name="Differs" stackId="a" fill="var(--status-danger)" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}

          {/* Security Settings Accordion */}
          <section className="overflow-hidden rounded-xl border border-border bg-card">
            <button
              type="button"
              onClick={() => setShowSecuritySettings((prev) => !prev)}
              className="flex w-full cursor-pointer items-center justify-between px-5 py-3.5 text-left transition-colors hover:bg-subtle/50"
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-md border',
                    user?.twoFactorEnabled
                      ? 'border-online/30 bg-online-bg text-online'
                      : 'border-brand-border bg-brand-muted text-brand'
                  )}
                >
                  {user?.twoFactorEnabled ? <ShieldCheck size={16} /> : <Shield size={16} />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-semibold text-text-primary">
                      Two-factor authentication
                    </span>
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-xs font-medium',
                        user?.twoFactorEnabled
                          ? 'border border-online/30 bg-online-bg text-online'
                          : 'border border-border bg-subtle text-text-muted'
                      )}
                    >
                      {user?.twoFactorEnabled ? (
                        <>
                          <CheckCircle2 size={11} />
                          Active
                        </>
                      ) : (
                        'Off'
                      )}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-text-muted">
                    TOTP authenticator app (Google Authenticator, Authy, 1Password)
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-text-muted">
                <span>{showSecuritySettings ? 'Hide' : 'Manage'}</span>
                {showSecuritySettings ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </div>
            </button>

            <AnimatePresence initial={false}>
              {showSecuritySettings && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                  className="overflow-hidden border-t border-border bg-subtle"
                >
                  <div className="px-5 py-4">
                    {twoFactorMessage && (
                      <div className="mb-4">
                        <Alert
                          type={twoFactorMessage.type}
                          message={twoFactorMessage.text}
                          onClose={() => setTwoFactorMessage(null)}
                        />
                      </div>
                    )}

                    {isSettingUp2FA ? (
                      <form
                        onSubmit={handleConfirm2FA}
                        className="rounded-lg border border-border bg-card p-5"
                      >
                        <div className="flex flex-wrap items-center gap-6">
                          {setupData?.qrCodeUrl && (
                            <div className="inline-block rounded-lg bg-white p-2.5 shadow-sm">
                              <img
                                src={setupData.qrCodeUrl}
                                alt="2FA QR Code"
                                className="block h-36 w-36"
                              />
                            </div>
                          )}
                          <div className="min-w-[240px] flex-1 space-y-3">
                            <div>
                              <div className="text-xs font-semibold text-text-primary">
                                1. Scan QR code or copy key
                              </div>
                              <p className="mt-1 text-xs text-text-muted">
                                Open your authenticator app and scan this QR code.
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <code className="rounded-md border border-border bg-subtle px-2.5 py-1.5 font-mono text-xs text-brand">
                                {setupData?.secret}
                              </code>
                              <button
                                type="button"
                                onClick={handleCopySecret}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-canvas px-2.5 py-1.5 text-xs text-text-secondary transition-colors hover:text-text-primary"
                              >
                                {copiedSecret ? (
                                  <Check size={12} className="text-online" />
                                ) : (
                                  <Copy size={12} />
                                )}
                                <span>{copiedSecret ? 'Copied' : 'Copy'}</span>
                              </button>
                            </div>

                            <div>
                              <div className="mb-1.5 text-xs font-semibold text-text-primary">
                                2. Enter 6-digit code
                              </div>
                              <div className="flex flex-wrap items-center gap-2">
                                <Input
                                  type="text"
                                  inputMode="numeric"
                                  maxLength={6}
                                  value={setupCode}
                                  onChange={(e) => setSetupCode(e.target.value.replace(/\D/g, ''))}
                                  placeholder="000000"
                                  required
                                  className="w-36 text-center font-mono text-base tracking-[0.2em]"
                                />
                                <button
                                  type="submit"
                                  disabled={is2FASubmitting || setupCode.length !== 6}
                                  className="inline-flex cursor-pointer items-center justify-center rounded-md bg-brand px-4 py-2 text-xs font-semibold text-brand-on transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {is2FASubmitting ? (
                                    <Loader2 size={14} className="animate-spin" />
                                  ) : (
                                    'Activate'
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setIsSettingUp2FA(false)
                                    setSetupData(null)
                                    setSetupCode('')
                                  }}
                                  className="cursor-pointer rounded-md border border-border bg-transparent px-3 py-2 text-xs text-text-secondary transition-colors hover:text-text-primary"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </form>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-text-secondary">
                          {user?.twoFactorEnabled
                            ? 'Switching devices? Re-enroll your authenticator app with a new QR code.'
                            : 'Protect your account by enrolling an authenticator app.'}
                        </p>
                        <button
                          type="button"
                          onClick={handleStartSetup2FA}
                          disabled={is2FASubmitting}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-3.5 py-2 text-xs font-medium text-text-primary transition-colors hover:border-border-strong disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {is2FASubmitting ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : (
                            <KeyRound size={13} />
                          )}
                          <span>
                            {user?.twoFactorEnabled ? 'Re-enroll authenticator' : 'Enable 2FA'}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* Actionable History */}
          <section>
            <div className="mb-3.5 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-text-primary">History</h2>
              <span className="font-mono text-xs text-text-muted tabular-nums">
                {attempts?.length ?? 0} attempts
              </span>
            </div>

            {attempts && attempts.length > 0 ? (
              <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                {attempts.map((attempt) => {
                  const isSuccess = attempt.status === 'success'
                  return (
                    <Link
                      key={attempt._id}
                      to={`/attempt/${attempt.assignmentId}`}
                      className="group flex items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-subtle/60"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {isSuccess ? (
                          <CheckCircle2 size={16} className="shrink-0 text-online" />
                        ) : (
                          <AlertCircle size={16} className="shrink-0 text-danger" />
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-sm font-medium text-text-primary">
                            <span className="truncate">{attempt.assignmentTitle}</span>
                            <ArrowUpRight
                              size={13}
                              className="shrink-0 text-text-muted opacity-0 transition-opacity group-hover:opacity-100"
                            />
                          </div>
                          <div className="truncate font-mono text-xs text-text-muted">
                            {attempt.query}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-end">
                        <span
                          className={cn(
                            'font-mono text-xs font-medium',
                            isSuccess ? 'text-online' : 'text-danger'
                          )}
                        >
                          {isSuccess ? 'Matched' : 'Differs'}
                        </span>
                        <span className="font-mono text-xs text-text-muted tabular-nums">
                          {new Date(attempt.executedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </Link>
                  )
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-card px-5 py-10 text-center text-sm text-text-secondary">
                No attempts yet.{' '}
                <Link to="/dashboard" className="font-medium text-brand hover:underline">
                  Pick your first challenge
                </Link>
                .
              </div>
            )}
          </section>
        </div>

        <Footer />
      </main>
    </>
  )
}
