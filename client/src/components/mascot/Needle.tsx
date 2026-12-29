import { motion, useReducedMotion } from 'framer-motion'

export type NeedleState = 'idle' | 'running' | 'wrong' | 'correct'

interface NeedleProps {
  state?: NeedleState
  size?: number
  className?: string
}

const ANGLE_MAP: Record<NeedleState, number> = {
  idle: -12,
  running: 36,
  wrong: 122,
  correct: 0,
}

export function Needle({ state = 'idle', size = 24, className }: NeedleProps) {
  const reduced = useReducedMotion()
  const northFill =
    state === 'wrong'
      ? 'var(--xi-error, var(--status-danger))'
      : state === 'idle'
        ? 'var(--xi-muted, var(--text-muted))'
        : 'var(--xi-accent, var(--brand-primary))'
  const ringStroke =
    state === 'correct'
      ? 'var(--xi-accent, var(--brand-primary))'
      : state === 'wrong'
        ? 'var(--xi-error, var(--status-danger))'
        : 'var(--xi-rule-strong, var(--border-strong))'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-label={`Needle status: ${state}`}
      role="img"
      className={className}
    >
      <circle cx="24" cy="24" r="19" stroke={ringStroke} strokeWidth="1.6" strokeOpacity={state === 'wrong' ? 0.55 : 1} />
      <path d="M24 5v4M24 39v4M5 24h4M39 24h4" stroke="var(--xi-muted, var(--text-muted))" strokeWidth="1.4" strokeLinecap="round" />
      <motion.g
        style={{ transformOrigin: '24px 24px' }}
        animate={
          reduced
            ? { rotate: ANGLE_MAP[state] }
            : state === 'running'
              ? { rotate: [-28, 38, -14, 24] }
              : { rotate: ANGLE_MAP[state] }
        }
        transition={
          reduced
            ? { duration: 0 }
            : state === 'running'
              ? { duration: 0.9, repeat: Infinity, repeatType: 'mirror', ease: [0.23, 1, 0.32, 1] }
              : { type: 'spring', stiffness: 260, damping: 20 }
        }
      >
        <polygon points="24,8 28.5,24 24,22 19.5,24" fill={northFill} />
        <polygon points="24,40 28.5,24 24,26 19.5,24" fill="var(--xi-muted, var(--text-muted))" fillOpacity="0.55" />
      </motion.g>
      <circle cx="24" cy="24" r="2.3" fill="var(--xi-canvas, var(--bg-canvas))" stroke="var(--xi-text, var(--text-primary))" strokeWidth="1" />
    </svg>
  )
}

export default Needle
