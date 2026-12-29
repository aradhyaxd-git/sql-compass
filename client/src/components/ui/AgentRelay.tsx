import { useState, useRef, useEffect, type ReactNode, type CSSProperties } from 'react'
import './AgentRelay.css'

export type RelayAgent = {
  id: string
  name: string
  task?: string
  color?: string
  icon?: ReactNode
  disabled?: boolean
}

export interface AgentRelayProps {
  agents?: RelayAgent[]
  value?: string
  defaultValue?: string
  onChange?: (id: string) => void
  label?: string
  spacing?: number
  duration?: number
  showTasks?: boolean
  colored?: boolean
  disabled?: boolean
  className?: string
  sourceIcon?: ReactNode
}

const segments = [0.36, 0.22, 0.11, 0.04]

const DEFAULT_TEAM: RelayAgent[] = [
  { id: 'claude', name: 'Claude Code', task: 'Run & explain challenges', color: '#E07A5F' },
  { id: 'cursor', name: 'Cursor', task: 'Inspect schemas via MCP', color: '#3FB950' },
  { id: 'postgres', name: 'PostgreSQL 16', task: 'Isolated sandbox runs', color: '#E3B341' },
]

function Mark({ index }: { index: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true">
      {index % 3 === 0 ? (
        <>
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={i} x="10.7" y="2" width="2.6" height="7" rx="1.3" transform={`rotate(${i * 36} 12 12)`} />
          ))}
        </>
      ) : index % 3 === 1 ? (
        <path d="M12 2.4L20.4 7.2V16.8L12 21.6L3.6 16.8V7.2L12 2.4Z" />
      ) : (
        <path d="M4 6.5C4 5.1 7.6 4 12 4s8 1.1 8 2.5v11c0 1.4-3.6 2.5-8 2.5s-8-1.1-8-2.5v-11z" />
      )}
    </svg>
  )
}

export default function AgentRelay({
  agents = DEFAULT_TEAM,
  value,
  defaultValue,
  onChange,
  label = 'MCP Hub',
  spacing = 10,
  duration = 760,
  showTasks = true,
  colored = true,
  disabled = false,
  className = '',
  sourceIcon,
}: AgentRelayProps) {
  const [local, setLocal] = useState(defaultValue ?? agents.find((a) => !a.disabled)?.id)
  const available = agents.filter((a) => !a.disabled)
  const selected = agents.find((a) => a.id === (value ?? local)) ?? available[0]
  const refs = useRef<Array<HTMLButtonElement | null>>([])
  const pulse = useRef<SVGGElement>(null)
  const hub = useRef<HTMLSpanElement>(null)
  const target = useRef<HTMLSpanElement>(null)
  const speed = useRef(duration)

  useEffect(() => {
    speed.current = duration
  }, [duration])

  useEffect(() => {
    if (
      !pulse.current ||
      !hub.current ||
      !target.current ||
      !speed.current ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined
    }
    const ms = Math.max(120, speed.current)
    const trail = Array.from(pulse.current.children).map((path, i) => {
      const len = segments[i]
      return path.animate(
        [
          { strokeDashoffset: String(0.08 + len), opacity: 0 },
          { strokeDashoffset: String(len - 0.31), opacity: 1, offset: 0.26 },
          { strokeDashoffset: String(len - 0.94), opacity: 1, offset: 0.72 },
          { strokeDashoffset: String(len - 1.42), opacity: 0 },
        ],
        { duration: ms, easing: 'cubic-bezier(.22,1,.36,1)' }
      )
    })
    const spin = hub.current.animate(
      [{ transform: 'rotate(0deg)' }, { transform: 'rotate(90deg)' }],
      { duration: ms * 0.84, easing: 'cubic-bezier(.22,1,.36,1)' }
    )
    const arrival = target.current.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(0.92)', offset: 0.3 },
        { transform: 'scale(1.07)', offset: 0.6 },
        { transform: 'scale(1)' },
      ],
      { delay: ms * 0.48, duration: ms * 0.6 }
    )
    return () => [...trail, spin, arrival].forEach((a) => a.cancel())
  }, [selected?.id])

  if (!agents.length) return null

  const choose = (agent: RelayAgent) => {
    if (disabled || agent.disabled || selected?.id === agent.id) return
    if (value === undefined) setLocal(agent.id)
    onChange?.(agent.id)
  }

  const gap = Math.max(0, spacing)
  const height = showTasks ? 52 : 42
  const step = height + gap
  const total = agents.length * step - gap

  const wire = (i: number) => {
    const y = i * step + height / 2
    return `M0 ${total / 2} C68 ${total / 2} 52 ${y} 120 ${y}`
  }

  const d = selected ? wire(agents.indexOf(selected)) : ''
  const styleFor = (a?: RelayAgent) =>
    ({ '--ar-tint': colored && a?.color ? a.color : 'var(--ar-fg)' }) as CSSProperties

  return (
    <div
      className={`agent-relay ${className}`}
      style={styleFor(selected)}
      role="radiogroup"
      aria-label="Route SQL Compass MCP tools"
      aria-disabled={disabled}
    >
      <div className="agent-relay__source">
        <span ref={hub} className="inline-flex items-center justify-center" aria-hidden="true">
          {sourceIcon ?? (
            <svg viewBox="0 0 28 28" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9">
              {[0, 90, 180, 270].map((angle) => (
                <path key={angle} d="M14 14C14 3.5 19 1.5 22 4.5C25.5 8 20 14 14 14Z" transform={`rotate(${angle} 14 14)`} />
              ))}
            </svg>
          )}
        </span>
        {label && <span className="agent-relay__label">{label}</span>}
      </div>

      <svg
        className="agent-relay__wires"
        viewBox={`0 0 120 ${total}`}
        style={{ height: total }}
        preserveAspectRatio="none"
        aria-hidden="true"
        fill="none"
      >
        {agents.map((a, i) => (
          <path
            key={a.id}
            d={wire(i)}
            stroke="currentColor"
            opacity=".16"
            strokeWidth="1.4"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {selected && (
          <g stroke="var(--ar-tint)" strokeWidth="1.6" strokeLinecap="round">
            <path d={d} opacity=".8" vectorEffect="non-scaling-stroke" />
            <g ref={pulse}>
              {segments.map((len, i) => (
                <path
                  key={len}
                  d={d}
                  pathLength="1"
                  stroke={i === 3 ? 'white' : undefined}
                  strokeOpacity={i === 3 ? 0.92 : 0.36 + i * 0.22}
                  strokeWidth={3.6 - i * 0.55}
                  strokeDasharray={`${len} 2`}
                  strokeDashoffset=".45"
                  opacity="0"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </g>
          </g>
        )}
      </svg>

      <div className="agent-relay__list" style={{ gap }}>
        {agents.map((a, i) => {
          const active = selected?.id === a.id
          return (
            <button
              type="button"
              ref={(node) => {
                refs.current[i] = node
              }}
              key={a.id}
              role="radio"
              aria-checked={active}
              tabIndex={active || (selected?.disabled && available[0] === a) ? 0 : -1}
              disabled={disabled || a.disabled}
              className="agent-relay__option"
              style={{ ...styleFor(a), height }}
              onClick={() => choose(a)}
              onKeyDown={(e) => {
                const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End']
                if (!keys.includes(e.key)) return
                e.preventDefault()

                const delta = keys.indexOf(e.key) < 2 ? 1 : -1
                const next =
                  e.key === 'Home'
                    ? available[0]
                    : e.key === 'End'
                      ? available[available.length - 1]
                      : available[(available.indexOf(a) + delta + available.length) % available.length]
                if (!next) return
                refs.current[agents.indexOf(next)]?.focus()
                choose(next)
              }}
            >
              <span className="agent-relay__mark" ref={active ? target : undefined} aria-hidden="true">
                {a.icon ?? <Mark index={i} />}
              </span>
              <span className="agent-relay__text">
                {a.name}
                {showTasks && a.task && <span className="agent-relay__task">{a.task}</span>}
              </span>
              <span className="agent-relay__indicator" aria-hidden="true" />
            </button>
          )
        })}
      </div>
    </div>
  )
}
