import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ElementType,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import './StarBorder.css'

export type StarBorderDirection = 'cw' | 'ccw'
export type StarBorderHover = 'none' | 'lap' | 'brighten' | 'pause' | 'reverse'
export type StarBorderTheme = 'dark' | 'light'

export interface StarBorderOwnProps {
  children?: ReactNode
  className?: string
  innerClassName?: string
  style?: CSSProperties
  color?: string
  trailColor?: string
  duration?: number
  thickness?: number
  radius?: number
  trailLength?: number
  stars?: number
  glow?: number
  sparkle?: boolean
  direction?: StarBorderDirection
  hover?: StarBorderHover
  clickPulse?: boolean
  theme?: StarBorderTheme
  backgroundColor?: string
  textColor?: string
  borderColor?: string
}

export type StarBorderProps<T extends ElementType = 'button'> = StarBorderOwnProps & {
  as?: T
} & Omit<ComponentPropsWithoutRef<T>, keyof StarBorderOwnProps | 'as'>

interface RGB {
  r: number
  g: number
  b: number
}

interface PerimeterPoint {
  x: number
  y: number
  nx: number
  ny: number
}

interface PulseWave {
  origin: number
  progress: number
  alpha: number
}

interface SparkleParticle {
  tOffset: number
  nOffset: number
  size: number
  phase: number
  speed: number
}

const BLEED = 16

function parseColor(input: string, fallback: RGB): RGB {
  const value = input.trim()

  if (value.startsWith('#')) {
    const hex = value.slice(1)
    if (hex.length === 3 || hex.length === 4) {
      const r = parseInt(hex[0] + hex[0], 16)
      const g = parseInt(hex[1] + hex[1], 16)
      const b = parseInt(hex[2] + hex[2], 16)
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return { r, g, b }
      }
    }
    if (hex.length === 6 || hex.length === 8) {
      const r = parseInt(hex.slice(0, 2), 16)
      const g = parseInt(hex.slice(2, 4), 16)
      const b = parseInt(hex.slice(4, 6), 16)
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return { r, g, b }
      }
    }
  }

  const rgbMatch = value.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i)
  if (rgbMatch) {
    return {
      r: Math.max(0, Math.min(255, Number(rgbMatch[1]))),
      g: Math.max(0, Math.min(255, Number(rgbMatch[2]))),
      b: Math.max(0, Math.min(255, Number(rgbMatch[3]))),
    }
  }

  return fallback
}

function mixRgb(a: RGB, b: RGB, t: number): RGB {
  const clamped = Math.max(0, Math.min(1, t))
  return {
    r: Math.round(a.r + (b.r - a.r) * clamped),
    g: Math.round(a.g + (b.g - a.g) * clamped),
    b: Math.round(a.b + (b.b - a.b) * clamped),
  }
}

function rgba(rgb: RGB, alpha: number): string {
  const a = Math.max(0, Math.min(1, alpha))
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${a.toFixed(3)})`
}

function mod1(value: number): number {
  const r = value % 1
  return r < 0 ? r + 1 : r
}

/**
 * Exact arc-length parameterization of a rounded rectangle centered at (ox, oy)
 * with width w, height h, and corner radius r.
 * Parameter t in [0, 1) traverses clockwise starting from top-left tangent point.
 */
function sampleRoundedRect(
  tNorm: number,
  ox: number,
  oy: number,
  w: number,
  h: number,
  rawRadius: number,
): PerimeterPoint {
  const r = Math.max(0, Math.min(rawRadius, w / 2, h / 2))
  const topLen = Math.max(0, w - 2 * r)
  const rightLen = Math.max(0, h - 2 * r)
  const arcLen = 0.5 * Math.PI * r
  const total = 2 * topLen + 2 * rightLen + 4 * arcLen

  if (total <= 0) {
    return { x: ox, y: oy, nx: 0, ny: -1 }
  }

  let d = mod1(tNorm) * total

  // Top edge (left -> right)
  if (d <= topLen) {
    return { x: ox + r + d, y: oy, nx: 0, ny: -1 }
  }
  d -= topLen

  // Top-right arc
  if (d <= arcLen) {
    const a = -Math.PI / 2 + (d / Math.max(r, 1e-6))
    const cx = ox + w - r
    const cy = oy + r
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, nx: Math.cos(a), ny: Math.sin(a) }
  }
  d -= arcLen

  // Right edge (top -> bottom)
  if (d <= rightLen) {
    return { x: ox + w, y: oy + r + d, nx: 1, ny: 0 }
  }
  d -= rightLen

  // Bottom-right arc
  if (d <= arcLen) {
    const a = d / Math.max(r, 1e-6)
    const cx = ox + w - r
    const cy = oy + h - r
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, nx: Math.cos(a), ny: Math.sin(a) }
  }
  d -= arcLen

  // Bottom edge (right -> left)
  if (d <= topLen) {
    return { x: ox + w - r - d, y: oy + h, nx: 0, ny: 1 }
  }
  d -= topLen

  // Bottom-left arc
  if (d <= arcLen) {
    const a = Math.PI / 2 + d / Math.max(r, 1e-6)
    const cx = ox + r
    const cy = oy + h - r
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, nx: Math.cos(a), ny: Math.sin(a) }
  }
  d -= arcLen

  // Left edge (bottom -> top)
  if (d <= rightLen) {
    return { x: ox, y: oy + h - r - d, nx: -1, ny: 0 }
  }
  d -= rightLen

  // Top-left arc
  const a = Math.PI + d / Math.max(r, 1e-6)
  const cx = ox + r
  const cy = oy + r
  return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, nx: Math.cos(a), ny: Math.sin(a) }
}

function projectClickToPerimeter(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): number {
  let bestT = 0
  let bestDist = Infinity
  const steps = 48
  for (let i = 0; i < steps; i++) {
    const t = i / steps
    const p = sampleRoundedRect(t, 0, 0, w, h, r)
    const dx = p.x - x
    const dy = p.y - y
    const dist = dx * dx + dy * dy
    if (dist < bestDist) {
      bestDist = dist
      bestT = t
    }
  }
  return bestT
}

function createSparkles(): SparkleParticle[] {
  return [
    { tOffset: -0.008, nOffset: -2.2, size: 1.35, phase: 0.4, speed: 6.2 },
    { tOffset: -0.022, nOffset: 2.0, size: 1.15, phase: 1.8, speed: 5.1 },
    { tOffset: -0.04, nOffset: -1.6, size: 1.0, phase: 3.1, speed: 7.4 },
    { tOffset: -0.015, nOffset: 0.3, size: 1.6, phase: 4.5, speed: 4.8 },
  ]
}

export default function StarBorder<T extends ElementType = 'button'>({
  as,
  children,
  className = '',
  innerClassName = '',
  style,
  color = '#5B7CFA',
  trailColor,
  duration = 4,
  thickness = 1.5,
  radius = 10,
  trailLength = 0.28,
  stars = 2,
  glow = 0.55,
  sparkle = true,
  direction = 'cw',
  hover = 'lap',
  clickPulse = true,
  theme = 'dark',
  backgroundColor,
  textColor,
  borderColor,
  onMouseEnter,
  onMouseLeave,
  onPointerDown,
  ...rest
}: StarBorderProps<T>) {
  const Component: ElementType = as ?? 'button'
  const rootRef = useRef<HTMLElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const hoveredRef = useRef(false)
  const pulsesRef = useRef<PulseWave[]>([])
  const sparklesRef = useRef<SparkleParticle[]>(createSparkles())
  const phaseRef = useRef(0)
  const speedRef = useRef(1)
  const boostRef = useRef(0)
  const [size, setSize] = useState({ width: 0, height: 0 })

  const mergedStyle = useMemo(() => {
    const vars: CSSProperties = {
      '--sb-radius': `${radius}px`,
      '--sb-bleed': `${BLEED}px`,
      '--sb-accent': color,
    } as CSSProperties

    if (backgroundColor) {
      (vars as Record<string, string>)['--sb-bg'] = backgroundColor
    }
    if (textColor) {
      (vars as Record<string, string>)['--sb-fg'] = textColor
    }
    if (borderColor) {
      (vars as Record<string, string>)['--sb-border'] = borderColor
    }

    return { ...vars, ...style }
  }, [radius, color, backgroundColor, textColor, borderColor, style])

  const setRefs = useCallback((node: HTMLElement | null) => {
    rootRef.current = node
  }, [])

  useEffect(() => {
    const el = rootRef.current
    if (!el) return

    const update = () => {
      const rect = el.getBoundingClientRect()
      setSize((prev) => {
        if (Math.abs(prev.width - rect.width) < 0.5 && Math.abs(prev.height - rect.height) < 0.5) {
          return prev
        }
        return { width: rect.width, height: rect.height }
      })
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || size.width <= 0 || size.height <= 0) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const cw = Math.ceil(size.width + BLEED * 2)
    const ch = Math.ceil(size.height + BLEED * 2)
    canvas.width = Math.round(cw * dpr)
    canvas.height = Math.round(ch * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const primaryRgb = parseColor(color, { r: 224, g: 122, b: 95 })
    const secondaryRgb = parseColor(trailColor ?? color, primaryRgb)
    const dirSign = direction === 'ccw' ? -1 : 1
    const safeDuration = Math.max(0.6, duration)
    const starCount = Math.max(1, Math.min(6, Math.round(stars)))
    const clampedTrail = Math.max(0.05, Math.min(0.6, trailLength))
    const clampedGlow = Math.max(0, Math.min(1, glow))
    const inset = thickness * 0.5
    const rx = BLEED + inset
    const ry = BLEED + inset
    const rw = Math.max(1, size.width - thickness)
    const rh = Math.max(1, size.height - thickness)
    const rr = Math.max(0, Math.min(radius - inset * 0.5, rw / 2, rh / 2))

    let rafId = 0
    let lastTime = performance.now()
    let elapsed = 0

    const drawFrame = (phase: number, glowBoost: number, timeSec: number) => {
      ctx.clearRect(0, 0, cw, ch)

      const segments = 26
      const effectiveGlow = Math.min(1, clampedGlow + glowBoost * 0.28)
      const isLight = theme === 'light'
      const baseAlphaScale = isLight ? 0.82 : 1

      // Draw each orbiting star & comet trail
      for (let s = 0; s < starCount; s++) {
        const headT = mod1(phase + s / starCount)

        // Outer soft halo pass
        if (effectiveGlow > 0.02) {
          ctx.lineCap = 'round'
          for (let i = 0; i < segments; i++) {
            const f0 = i / segments
            const f1 = (i + 1) / segments
            const t0 = mod1(headT - dirSign * clampedTrail * f0)
            const t1 = mod1(headT - dirSign * clampedTrail * f1)
            const p0 = sampleRoundedRect(t0, rx, ry, rw, rh, rr)
            const p1 = sampleRoundedRect(t1, rx, ry, rw, rh, rr)
            const fade = Math.pow(1 - f0, 1.95)
            const segColor = mixRgb(primaryRgb, secondaryRgb, f0 * 0.85)

            ctx.beginPath()
            ctx.moveTo(p0.x, p0.y)
            ctx.lineTo(p1.x, p1.y)
            ctx.strokeStyle = rgba(segColor, fade * effectiveGlow * 0.42 * baseAlphaScale)
            ctx.lineWidth = thickness + (isLight ? 4.5 : 6.5) * effectiveGlow * fade
            ctx.stroke()
          }
        }

        // Crisp core comet trail
        ctx.lineCap = 'round'
        for (let i = 0; i < segments; i++) {
          const f0 = i / segments
          const f1 = (i + 1) / segments
          const t0 = mod1(headT - dirSign * clampedTrail * f0)
          const t1 = mod1(headT - dirSign * clampedTrail * f1)
          const p0 = sampleRoundedRect(t0, rx, ry, rw, rh, rr)
          const p1 = sampleRoundedRect(t1, rx, ry, rw, rh, rr)
          const fade = Math.pow(1 - f0, 1.65)
          const segColor = mixRgb(primaryRgb, secondaryRgb, f0)

          ctx.beginPath()
          ctx.moveTo(p0.x, p0.y)
          ctx.lineTo(p1.x, p1.y)
          ctx.strokeStyle = rgba(segColor, fade * (0.9 + glowBoost * 0.1) * baseAlphaScale)
          ctx.lineWidth = Math.max(0.6, thickness * (0.45 + 0.7 * fade))
          ctx.stroke()
        }

        // Bright star head bloom
        const head = sampleRoundedRect(headT, rx, ry, rw, rh, rr)
        const headRadius = 3.2 + effectiveGlow * (isLight ? 4.2 : 5.8)
        const grad = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, headRadius)
        grad.addColorStop(0, rgba(mixRgb(primaryRgb, { r: 255, g: 255, b: 255 }, isLight ? 0.2 : 0.65), 0.95 * baseAlphaScale))
        grad.addColorStop(0.35, rgba(primaryRgb, (0.55 + glowBoost * 0.25) * baseAlphaScale))
        grad.addColorStop(1, rgba(primaryRgb, 0))
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(head.x, head.y, headRadius, 0, Math.PI * 2)
        ctx.fill()

        // Twinkling micro-sparkles trailing the head
        if (sparkle && !prefersReduced) {
          for (const sp of sparklesRef.current) {
            const twinkle = 0.5 + 0.5 * Math.sin(timeSec * sp.speed + sp.phase + s * 2.1)
            if (twinkle < 0.35) continue
            const pt = sampleRoundedRect(headT + dirSign * sp.tOffset, rx, ry, rw, rh, rr)
            const sx = pt.x + pt.nx * sp.nOffset
            const sy = pt.y + pt.ny * sp.nOffset
            ctx.fillStyle = rgba(
              mixRgb(primaryRgb, secondaryRgb, 0.4),
              (twinkle - 0.35) * 1.15 * baseAlphaScale,
            )
            ctx.beginPath()
            ctx.arc(sx, sy, sp.size * (0.65 + twinkle * 0.45), 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }

      // Click pulse waves traveling bidirectionally around the perimeter
      const activePulses = pulsesRef.current
      for (let p = activePulses.length - 1; p >= 0; p--) {
        const wave = activePulses[p]
        if (wave.alpha <= 0.01) {
          activePulses.splice(p, 1)
          continue
        }
        const span = 0.08 + wave.progress * 0.46
        const pulseSegs = 12
        for (const sign of [-1, 1] as const) {
          for (let i = 0; i < pulseSegs; i++) {
            const f0 = i / pulseSegs
            const f1 = (i + 1) / pulseSegs
            const t0 = mod1(wave.origin + sign * (wave.progress * 0.5 + f0 * span * 0.35))
            const t1 = mod1(wave.origin + sign * (wave.progress * 0.5 + f1 * span * 0.35))
            const pt0 = sampleRoundedRect(t0, rx, ry, rw, rh, rr)
            const pt1 = sampleRoundedRect(t1, rx, ry, rw, rh, rr)
            const fade = (1 - f0) * wave.alpha

            ctx.beginPath()
            ctx.moveTo(pt0.x, pt0.y)
            ctx.lineTo(pt1.x, pt1.y)
            ctx.strokeStyle = rgba(
              mixRgb(primaryRgb, { r: 255, g: 255, b: 255 }, isLight ? 0.1 : 0.45),
              fade * 0.85 * baseAlphaScale,
            )
            ctx.lineWidth = thickness + 1.6 * fade
            ctx.stroke()
          }
        }
      }
    }

    if (prefersReduced) {
      drawFrame(0.08, 0, 0)
      return
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now
      elapsed += dt

      const isHovered = hoveredRef.current
      let targetSpeed = 1
      let targetBoost = 0

      if (isHovered) {
        if (hover === 'lap') {
          targetSpeed = 2.45
          targetBoost = 0.85
        } else if (hover === 'brighten') {
          targetSpeed = 1.25
          targetBoost = 1
        } else if (hover === 'pause') {
          targetSpeed = 0
          targetBoost = 0.5
        } else if (hover === 'reverse') {
          targetSpeed = -1.35
          targetBoost = 0.6
        }
      }

      const damp = 1 - Math.exp(-8 * dt)
      speedRef.current += (targetSpeed - speedRef.current) * damp
      boostRef.current += (targetBoost - boostRef.current) * damp

      phaseRef.current = mod1(phaseRef.current + (dt / safeDuration) * speedRef.current * dirSign)

      for (const wave of pulsesRef.current) {
        wave.progress += dt * 1.15
        wave.alpha *= Math.exp(-3.1 * dt)
      }

      drawFrame(phaseRef.current, boostRef.current, elapsed)
      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [size, color, trailColor, duration, thickness, radius, trailLength, stars, glow, sparkle, direction, hover, theme])

  const handleMouseEnter = (e: MouseEvent<HTMLElement>) => {
    hoveredRef.current = true
    if (typeof onMouseEnter === 'function') {
      onMouseEnter(e as never)
    }
  }

  const handleMouseLeave = (e: MouseEvent<HTMLElement>) => {
    hoveredRef.current = false
    if (typeof onMouseLeave === 'function') {
      onMouseLeave(e as never)
    }
  }

  const handlePointerDown = (e: PointerEvent<HTMLElement>) => {
    if (clickPulse && rootRef.current) {
      const rect = rootRef.current.getBoundingClientRect()
      const localX = e.clientX - rect.left
      const localY = e.clientY - rect.top
      const origin = projectClickToPerimeter(localX, localY, rect.width, rect.height, radius)
      pulsesRef.current.push({ origin, progress: 0, alpha: 1 })
    }
    if (typeof onPointerDown === 'function') {
      onPointerDown(e as never)
    }
  }

  return (
    <Component
      ref={setRefs}
      data-theme={theme}
      className={`star-border ${className}`.trim()}
      style={mergedStyle}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onPointerDown={handlePointerDown}
      {...rest}
    >
      <canvas ref={canvasRef} className="star-border__canvas" aria-hidden="true" />
      <span className={`star-border__inner ${innerClassName}`.trim()}>{children}</span>
    </Component>
  )
}
