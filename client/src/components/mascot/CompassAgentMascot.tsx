import { motion, useReducedMotion } from 'framer-motion'

export type AgentMascotState = 'idle' | 'thinking' | 'happy' | 'confused'

interface CompassAgentMascotProps {
  state?: AgentMascotState
  size?: number
  className?: string
}

/**
 * Hand-crafted 16-bit pixel-art sprite companion for SQL Compass.
 * Drawn on a crisp integer 18x16 grid with shapeRendering="crispEdges".
 */
export function CompassAgentMascot({
  state = 'idle',
  size = 38,
  className,
}: CompassAgentMascotProps) {
  const reduced = useReducedMotion()

  const base =
    state === 'happy'
      ? '#2E9E6B'
      : state === 'confused'
        ? '#D98A2B'
        : 'var(--agent-accent, #D97757)'

  const shade =
    state === 'happy'
      ? '#1E6E49'
      : state === 'confused'
        ? '#9C5E18'
        : '#A84E32'

  const light =
    state === 'happy'
      ? '#5CD69C'
      : state === 'confused'
        ? '#F4B860'
        : '#F29B7B'

  const eye = '#141312'
  const blush = state === 'happy' ? '#F5A5B8' : '#E8735A'

  return (
    <motion.svg
      width={size}
      height={Math.round((size * 16) / 18)}
      viewBox="0 0 18 16"
      fill="none"
      shapeRendering="crispEdges"
      role="img"
      aria-label={`Compass Agent (${state})`}
      className={className}
      animate={
        reduced
          ? undefined
          : state === 'thinking'
            ? { y: [0, -1.5, 0] }
            : state === 'happy'
              ? { y: [0, -2.2, 0] }
              : state === 'confused'
                ? { x: [-0.8, 0.8, -0.4, 0] }
                : { y: [0, -0.6, 0] }
      }
      transition={
        reduced
          ? { duration: 0 }
          : state === 'thinking'
            ? { duration: 0.7, repeat: Infinity, ease: 'easeInOut' }
            : state === 'happy'
              ? { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
              : state === 'confused'
                ? { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
                : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
      }
    >
      {/* Floating pixel spark when thinking or happy */}
      {state === 'thinking' && (
        <motion.g
          animate={reduced ? undefined : { opacity: [0.35, 1, 0.35] }}
          transition={{ duration: 0.65, repeat: Infinity }}
        >
          <rect x="8" y="0" width="2" height="1" fill="#FDE68A" />
          <rect x="7" y="1" width="1" height="1" fill="#FDE68A" />
          <rect x="10" y="1" width="1" height="1" fill="#FDE68A" />
        </motion.g>
      )}
      {state === 'happy' && (
        <g>
          <rect x="1" y="1" width="1" height="1" fill="#FDE68A" />
          <rect x="16" y="1" width="1" height="1" fill="#FDE68A" />
          <rect x="8" y="0" width="2" height="1" fill="#5CD69C" />
        </g>
      )}

      {/* Pixel ears / compass crest */}
      <rect x="4" y="2" width="2" height="1" fill={light} />
      <rect x="12" y="2" width="2" height="1" fill={light} />
      <rect x="4" y="3" width="3" height="1" fill={base} />
      <rect x="11" y="3" width="3" height="1" fill={base} />

      {/* Tiny north-diamond pixel tuft on center head */}
      <rect x="8" y="2" width="2" height="1" fill={light} />

      {/* Main chunky sprite head/body */}
      <rect x="3" y="4" width="12" height="1" fill={light} />
      <rect x="2" y="5" width="14" height="6" fill={base} />
      <rect x="3" y="11" width="12" height="1" fill={shade} />

      {/* Crisp side pixel shading & tiny stubby waving arms */}
      <rect x="15" y="5" width="1" height="6" fill={shade} opacity="0.55" />
      <motion.g
        animate={
          reduced || state !== 'thinking'
            ? undefined
            : { y: [0, -1, 0] }
        }
        transition={{ duration: 0.45, repeat: Infinity }}
      >
        <rect x="0" y="7" width="2" height="2" fill={base} />
        <rect x="1" y="8" width="1" height="1" fill={shade} />
      </motion.g>
      <motion.g
        animate={
          reduced || state !== 'thinking'
            ? undefined
            : { y: [-1, 0, -1] }
        }
        transition={{ duration: 0.45, repeat: Infinity }}
      >
        <rect x="16" y="7" width="2" height="2" fill={base} />
        <rect x="16" y="8" width="1" height="1" fill={shade} />
      </motion.g>

      {/* Cute rosy cheeks */}
      <rect x="3" y="9" width="1" height="1" fill={blush} opacity="0.7" />
      <rect x="14" y="9" width="1" height="1" fill={blush} opacity="0.7" />

      {/* Expressive pixel eyes */}
      {state === 'happy' ? (
        <g fill={eye}>
          {/* Left ^ eye */}
          <rect x="4" y="8" width="1" height="1" />
          <rect x="5" y="7" width="1" height="1" />
          <rect x="6" y="8" width="1" height="1" />
          {/* Right ^ eye */}
          <rect x="11" y="8" width="1" height="1" />
          <rect x="12" y="7" width="1" height="1" />
          <rect x="13" y="8" width="1" height="1" />
        </g>
      ) : state === 'confused' ? (
        <g fill={eye}>
          <rect x="5" y="6" width="2" height="2" />
          <rect x="11" y="7" width="2" height="1" />
          {/* tiny pixel mouth wiggle */}
          <rect x="8" y="9" width="2" height="1" />
        </g>
      ) : (
        <motion.g
          fill={eye}
          animate={
            reduced || state !== 'thinking'
              ? undefined
              : { x: [-1, 1, -1] }
          }
          transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Left eye + white pixel glint */}
          <rect x="5" y="6" width="2" height="3" />
          <rect x="5" y="6" width="1" height="1" fill="#FFFDF8" />
          {/* Right eye + white pixel glint */}
          <rect x="11" y="6" width="2" height="3" />
          <rect x="11" y="6" width="1" height="1" fill="#FFFDF8" />
        </motion.g>
      )}

      {/* Tiny pixel smile */}
      {state !== 'confused' && (
        <g fill={eye}>
          <rect x="8" y="9" width="2" height="1" opacity="0.6" />
        </g>
      )}

      {/* Sturdy pixel feet that alternate step when thinking */}
      <motion.g
        animate={
          reduced || state !== 'thinking'
            ? undefined
            : { y: [0, -1, 0] }
        }
        transition={{ duration: 0.38, repeat: Infinity }}
      >
        <rect x="4" y="12" width="2" height="2" fill={shade} />
        <rect x="3" y="13" width="3" height="1" fill={shade} />
      </motion.g>
      <motion.g
        animate={
          reduced || state !== 'thinking'
            ? undefined
            : { y: [-1, 0, -1] }
        }
        transition={{ duration: 0.38, repeat: Infinity }}
      >
        <rect x="12" y="12" width="2" height="2" fill={shade} />
        <rect x="12" y="13" width="3" height="1" fill={shade} />
      </motion.g>

      {/* Pixel drop shadow */}
      <rect x="4" y="15" width="10" height="1" fill="#000000" opacity="0.18" />
    </motion.svg>
  )
}

export default CompassAgentMascot
