import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import './TechText.css'

export type TechTextAlign = 'left' | 'center' | 'right'
export type TechTextIntro = 'none' | 'metrics' | 'scan' | 'fade'

export interface TechTextProps {
  text: string
  fontFamily?: string
  fontWeight?: number | string
  fontSize?: number | string
  letterSpacing?: number
  color?: string
  accentColor?: string
  align?: TechTextAlign
  reveal?: number
  dashLength?: number
  dashGap?: number
  specks?: number
  selection?: boolean
  labels?: boolean
  draggable?: boolean
  bounce?: number
  sweep?: boolean
  speed?: number
  clickKick?: boolean
  intro?: TechTextIntro
  introDuration?: number
  guides?: boolean
  className?: string
  style?: CSSProperties
}

interface GlyphState {
  char: string
  index: number
  isSpace: boolean
  baseX: number
  baseY: number
  width: number
  ascent: number
  descent: number
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vrot: number
  scale: number
  vscale: number
  flash: number
  waveSeed: number
}

interface SpeckParticle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  life: number
  maxLife: number
  glyphIndex: number
  offsetX: number
  offsetY: number
  phase: number
  ambient: boolean
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.trim().replace('#', '')
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16)
    const g = parseInt(clean[1] + clean[1], 16)
    const b = parseInt(clean[2] + clean[2], 16)
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${alpha})`
    }
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16)
    const g = parseInt(clean.slice(2, 4), 16)
    const b = parseInt(clean.slice(4, 6), 16)
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${alpha})`
    }
  }
  return hex
}

function resolveFontSizePx(fontSize: number | string, containerWidth: number): number {
  if (typeof fontSize === 'number' && Number.isFinite(fontSize)) {
    return fontSize
  }
  const raw = String(fontSize).trim()
  if (raw.endsWith('px')) {
    const parsed = parseFloat(raw)
    if (Number.isFinite(parsed)) return parsed
  }
  if (raw.endsWith('rem')) {
    const parsed = parseFloat(raw)
    if (Number.isFinite(parsed)) return parsed * 16
  }
  const clampMatch = raw.match(/^clamp\(\s*([^,]+),\s*([^,]+),\s*([^)]+)\s*\)$/i)
  if (clampMatch) {
    const parseUnit = (part: string): number => {
      const p = part.trim()
      if (p.endsWith('rem')) return parseFloat(p) * 16
      if (p.endsWith('px')) return parseFloat(p)
      if (p.endsWith('vw')) return (parseFloat(p) / 100) * Math.max(containerWidth, 320)
      const n = parseFloat(p)
      return Number.isFinite(n) ? n : 64
    }
    const min = parseUnit(clampMatch[1])
    const pref = parseUnit(clampMatch[2])
    const max = parseUnit(clampMatch[3])
    return clamp(pref, min, max)
  }
  const fallback = parseFloat(raw)
  return Number.isFinite(fallback) ? fallback : 96
}

export default function TechText({
  text,
  fontFamily = "'Geist', -apple-system, BlinkMacSystemFont, sans-serif",
  fontWeight = 600,
  fontSize = 'clamp(2.4rem, 9.2vw, 7.2rem)',
  letterSpacing = -0.035,
  color = '#ECECEC',
  accentColor = '#E07A5F',
  align = 'center',
  reveal = 0.24,
  dashLength = 5,
  dashGap = 4,
  specks = 16,
  selection = true,
  labels = true,
  draggable = true,
  bounce = 0.42,
  sweep = true,
  speed = 1,
  clickKick = true,
  intro = 'metrics',
  introDuration = 1050,
  guides = false,
  className = '',
  style,
}: TechTextProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const redrawRef = useRef<(() => void) | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const propsRef = useRef({
    text,
    fontFamily,
    fontWeight,
    fontSize,
    letterSpacing,
    color,
    accentColor,
    align,
    reveal,
    dashLength,
    dashGap,
    specks,
    selection,
    labels,
    draggable,
    bounce,
    sweep,
    speed,
    clickKick,
    intro,
    introDuration,
    guides,
  })

  propsRef.current = {
    text,
    fontFamily,
    fontWeight,
    fontSize,
    letterSpacing,
    color,
    accentColor,
    align,
    reveal,
    dashLength,
    dashGap,
    specks,
    selection,
    labels,
    draggable,
    bounce,
    sweep,
    speed,
    clickKick,
    intro,
    introDuration,
    guides,
  }

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    let rafId = 0
    let disposed = false
    let isVisible = true
    let width = 0
    let height = 0
    let dpr = 1
    let resolvedFontPx = 72
    let baselineY = 0
    let capTopY = 0
    let totalAdvance = 0
    let startX = 0
    let lastTime = performance.now()
    let elapsed = 0
    let introStart = performance.now()
    let introDone = propsRef.current.intro === 'none' || prefersReducedMotion
    let hoveredIndex = -1
    let dragIndex = -1
    let dragPointerId: number | null = null
    let dragOffsetX = 0
    let dragOffsetY = 0
    let pointerDownX = 0
    let pointerDownY = 0
    let pointerMovedDist = 0

    let glyphs: GlyphState[] = []
    let particles: SpeckParticle[] = []

    const seedAmbientSpecks = () => {
      const p = propsRef.current
      const count = Math.max(0, Math.round(p.specks))
      const nonSpace = glyphs.filter((g) => !g.isSpace)
      particles = particles.filter((pt) => !pt.ambient)
      if (nonSpace.length === 0 || count === 0) return

      for (let i = 0; i < count; i += 1) {
        const g = nonSpace[(i * 7 + 3) % nonSpace.length]
        particles.push({
          x: g.baseX,
          y: g.baseY,
          vx: 0,
          vy: 0,
          size: i % 3 === 0 ? 3 : 2,
          life: 1,
          maxLife: 1,
          glyphIndex: g.index,
          offsetX: (Math.sin(i * 12.9898) * 0.5 + 0.5) * g.width,
          offsetY: -((Math.cos(i * 78.233) * 0.5 + 0.5) * Math.max(g.ascent, resolvedFontPx * 0.65)),
          phase: i * 1.17,
          ambient: true,
        })
      }
    }

    const spawnBurst = (cx: number, cy: number, count: number) => {
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5
        const mag = 45 + Math.random() * 115
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag - 25,
          size: Math.random() > 0.45 ? 2.5 : 3.5,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.4,
          glyphIndex: -1,
          offsetX: 0,
          offsetY: 0,
          phase: Math.random() * Math.PI * 2,
          ambient: false,
        })
      }
    }

    const layout = () => {
      const rect = container.getBoundingClientRect()
      width = Math.max(1, Math.round(rect.width))
      const p = propsRef.current

      const desiredFontPx = resolveFontSizePx(p.fontSize, width)
      const horizontalPadding = Math.min(48, Math.max(16, width * 0.04))
      const maxTextWidth = Math.max(120, width - horizontalPadding * 2)

      const measureAt = (px: number): { total: number; widths: number[]; ascent: number; descent: number } => {
        ctx.font = `${p.fontWeight} ${px}px ${p.fontFamily}`
        const tracking = px * p.letterSpacing
        const widths: number[] = []
        let total = 0
        let maxAscent = px * 0.72
        let maxDescent = px * 0.14

        for (let i = 0; i < p.text.length; i += 1) {
          const ch = p.text[i]
          const m = ctx.measureText(ch)
          const w = m.width
          widths.push(w)
          total += w + (i < p.text.length - 1 ? tracking : 0)
          if (m.actualBoundingBoxAscent > maxAscent) maxAscent = m.actualBoundingBoxAscent
          if (m.actualBoundingBoxDescent > maxDescent) maxDescent = m.actualBoundingBoxDescent
        }
        return { total, widths, ascent: maxAscent, descent: maxDescent }
      }

      let measured = measureAt(desiredFontPx)
      resolvedFontPx = desiredFontPx
      if (measured.total > maxTextWidth && measured.total > 0) {
        const fitScale = maxTextWidth / measured.total
        resolvedFontPx = Math.max(22, desiredFontPx * fitScale)
        measured = measureAt(resolvedFontPx)
      }

      const verticalPadTop = Math.max(38, resolvedFontPx * 0.42)
      const verticalPadBottom = Math.max(32, resolvedFontPx * 0.34)
      height = Math.max(120, Math.round(measured.ascent + measured.descent + verticalPadTop + verticalPadBottom))

      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      container.style.height = `${height}px`

      totalAdvance = measured.total
      if (p.align === 'left') {
        startX = horizontalPadding
      } else if (p.align === 'right') {
        startX = Math.max(horizontalPadding, width - horizontalPadding - totalAdvance)
      } else {
        startX = (width - totalAdvance) / 2
      }

      baselineY = Math.round(verticalPadTop + measured.ascent)
      capTopY = baselineY - measured.ascent

      const tracking = resolvedFontPx * p.letterSpacing
      let cursorX = startX
      const prev = glyphs
      glyphs = []

      for (let i = 0; i < p.text.length; i += 1) {
        const char = p.text[i]
        const w = measured.widths[i]
        const m = ctx.measureText(char)
        const existing = prev[i] && prev[i].char === char ? prev[i] : null

        glyphs.push({
          char,
          index: i,
          isSpace: char.trim().length === 0,
          baseX: cursorX,
          baseY: baselineY,
          width: w,
          ascent: m.actualBoundingBoxAscent || measured.ascent,
          descent: m.actualBoundingBoxDescent || measured.descent,
          x: existing ? existing.x : 0,
          y: existing ? existing.y : 0,
          vx: existing ? existing.vx : 0,
          vy: existing ? existing.vy : 0,
          rot: existing ? existing.rot : 0,
          vrot: existing ? existing.vrot : 0,
          scale: existing ? existing.scale : 1,
          vscale: existing ? existing.vscale : 0,
          flash: existing ? existing.flash : 0,
          waveSeed: i * 0.65,
        })

        cursorX += w + (i < p.text.length - 1 ? tracking : 0)
      }

      seedAmbientSpecks()
    }

    const hitTest = (px: number, py: number): number => {
      const padX = Math.max(4, resolvedFontPx * 0.04)
      const padY = Math.max(10, resolvedFontPx * 0.14)
      for (let i = 0; i < glyphs.length; i += 1) {
        const g = glyphs[i]
        if (g.isSpace) continue
        const left = g.baseX + g.x - padX
        const right = g.baseX + g.x + g.width + padX
        const top = g.baseY + g.y - g.ascent - padY
        const bottom = g.baseY + g.y + g.descent + padY
        if (px >= left && px <= right && py >= top && py <= bottom) {
          return i
        }
      }
      return -1
    }

    const triggerKick = (originIndex: number, px: number, py: number) => {
      const nonSpaceOrigin = originIndex >= 0 ? glyphs[originIndex] : null
      const originX = nonSpaceOrigin ? nonSpaceOrigin.baseX + nonSpaceOrigin.width / 2 : px

      for (let i = 0; i < glyphs.length; i += 1) {
        const g = glyphs[i]
        if (g.isSpace) continue
        const gx = g.baseX + g.width / 2
        const dist = Math.abs(gx - originX)
        const falloff = Math.exp(-dist / Math.max(180, resolvedFontPx * 2.2))
        const dir = gx >= originX ? 1 : -1

        g.vy -= (260 + Math.random() * 90) * falloff
        g.vx += dir * 65 * falloff
        g.vrot += (dir * 1.9 + (Math.random() - 0.5) * 1.4) * falloff
        g.vscale += 0.9 * falloff
        g.flash = Math.max(g.flash, falloff)
      }

      spawnBurst(px, py, 10)
      schedule()
    }

    const drawCornerBrackets = (
      x: number,
      y: number,
      w: number,
      h: number,
      strokeColor: string,
      alpha: number
    ) => {
      const len = Math.max(6, Math.min(12, Math.min(w, h) * 0.22))
      ctx.save()
      ctx.strokeStyle = hexToRgba(strokeColor, alpha)
      ctx.lineWidth = 1.25

      // Thin bounding frame
      ctx.strokeRect(x, y, w, h)

      // Corner ticks
      ctx.lineWidth = 2
      ctx.beginPath()
      // top-left
      ctx.moveTo(x, y + len)
      ctx.lineTo(x, y)
      ctx.lineTo(x + len, y)
      // top-right
      ctx.moveTo(x + w - len, y)
      ctx.lineTo(x + w, y)
      ctx.lineTo(x + w, y + len)
      // bottom-right
      ctx.moveTo(x + w, y + h - len)
      ctx.lineTo(x + w, y + h)
      ctx.lineTo(x + w - len, y + h)
      // bottom-left
      ctx.moveTo(x + len, y + h)
      ctx.lineTo(x, y + h)
      ctx.lineTo(x, y + h - len)
      ctx.stroke()
      ctx.restore()
    }

    const renderFrame = (now: number) => {
      if (disposed) return
      const p = propsRef.current
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now
      elapsed += dt * p.speed

      // Intro progress
      let introT = 1
      if (!introDone) {
        introT = clamp((now - introStart) / Math.max(200, p.introDuration), 0, 1)
        if (introT >= 1) introDone = true
      }

      // Spring parameters from bounce (0..1)
      const stiffness = 170 + (1 - clamp(p.bounce, 0, 1)) * 120
      const damping = 18 - clamp(p.bounce, 0, 1) * 9.5

      let anyMoving = false
      for (let i = 0; i < glyphs.length; i += 1) {
        const g = glyphs[i]
        if (g.isSpace) continue

        if (i !== dragIndex) {
          const ax = -stiffness * g.x - damping * g.vx
          const ay = -stiffness * g.y - damping * g.vy
          const ar = -stiffness * 0.9 * g.rot - damping * 0.95 * g.vrot
          const as = -210 * (g.scale - 1) - 16 * g.vscale

          g.vx += ax * dt
          g.vy += ay * dt
          g.x += g.vx * dt
          g.y += g.vy * dt

          g.vrot += ar * dt
          g.rot += g.vrot * dt

          g.vscale += as * dt
          g.scale += g.vscale * dt

          if (
            Math.abs(g.x) < 0.08 &&
            Math.abs(g.y) < 0.08 &&
            Math.abs(g.vx) < 0.5 &&
            Math.abs(g.vy) < 0.5 &&
            Math.abs(g.rot) < 0.002
          ) {
            g.x = 0
            g.y = 0
            g.vx = 0
            g.vy = 0
            g.rot = 0
            g.vrot = 0
            g.scale = 1
            g.vscale = 0
          } else {
            anyMoving = true
          }
        } else {
          anyMoving = true
        }

        if (g.flash > 0.005) {
          g.flash = Math.max(0, g.flash - dt * 1.9)
          anyMoving = true
        } else {
          g.flash = 0
        }
      }

      // Update burst specks
      const nextParticles: SpeckParticle[] = []
      for (let i = 0; i < particles.length; i += 1) {
        const pt = particles[i]
        if (pt.ambient) {
          nextParticles.push(pt)
          continue
        }
        pt.life += dt
        if (pt.life < pt.maxLife) {
          pt.vy += 180 * dt
          pt.x += pt.vx * dt
          pt.y += pt.vy * dt
          pt.vx *= 0.96
          nextParticles.push(pt)
          anyMoving = true
        }
      }
      particles = nextParticles

      // Clear canvas
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      // Optional technical drafting guides
      if (p.guides) {
        const guideAlpha = 0.14 * easeOutCubic(introT)
        ctx.save()
        ctx.strokeStyle = hexToRgba(p.color, guideAlpha)
        ctx.lineWidth = 1
        ctx.setLineDash([3, 5])

        // Cap height line
        ctx.beginPath()
        ctx.moveTo(0, capTopY)
        ctx.lineTo(width, capTopY)
        // Baseline
        ctx.moveTo(0, baselineY)
        ctx.lineTo(width, baselineY)
        ctx.stroke()
        ctx.restore()
      }

      // Sweep position (0..1 across wordmark)
      const sweepActive = p.sweep && !prefersReducedMotion
      const sweepCenterX = sweepActive
        ? startX + ((elapsed * 0.18) % 1.45 - 0.22) * totalAdvance
        : startX + totalAdvance * (1 - clamp(p.reveal, 0, 1))
      const sweepHalfWidth = Math.max(70, totalAdvance * Math.max(0.14, clamp(p.reveal, 0, 1) * 0.55))

      const dashOffset = sweepActive ? -elapsed * 26 : 0
      const introEase = easeOutCubic(introT)

      ctx.font = `${p.fontWeight} ${resolvedFontPx}px ${p.fontFamily}`
      ctx.textBaseline = 'alphabetic'
      ctx.textAlign = 'left'

      // Draw each glyph
      for (let i = 0; i < glyphs.length; i += 1) {
        const g = glyphs[i]
        if (g.isSpace) continue

        const glyphCenterX = g.baseX + g.width / 2
        const distFromSweep = Math.abs(glyphCenterX - sweepCenterX)
        const sweepWeight =
          p.reveal > 0
            ? clamp(1 - distFromSweep / sweepHalfWidth, 0, 1)
            : 0

        // Intro reveal per glyph
        const normIdx = glyphs.length > 1 ? i / (glyphs.length - 1) : 0
        let glyphIntro = 1
        let glyphOutlineMix = 0

        if (!introDone && p.intro !== 'none') {
          if (p.intro === 'metrics') {
            const localT = clamp((introT - normIdx * 0.42) / 0.52, 0, 1)
            glyphIntro = easeOutCubic(localT)
            glyphOutlineMix = 1 - glyphIntro
          } else if (p.intro === 'scan') {
            const localT = clamp((introT - normIdx * 0.5) / 0.45, 0, 1)
            glyphIntro = easeOutCubic(localT)
            glyphOutlineMix = (1 - glyphIntro) * 0.85
          } else {
            glyphIntro = introEase
          }
        }

        const isHovered = i === hoveredIndex
        const isDragged = i === dragIndex
        const techMix = clamp(
          Math.max(sweepWeight * 0.65, glyphOutlineMix, isDragged ? 0.55 : isHovered ? 0.35 : 0, g.flash * 0.6),
          0,
          1
        )

        const pivotX = g.baseX + g.x + g.width / 2
        const pivotY = g.baseY + g.y - g.ascent * 0.45

        ctx.save()
        ctx.translate(pivotX, pivotY)
        ctx.rotate(g.rot)
        ctx.scale(g.scale, g.scale)
        ctx.translate(-g.width / 2, g.ascent * 0.45)

        // Solid fill (slightly opened up when in dashed technical state)
        const fillAlpha = clamp((1 - techMix * 0.62) * (0.15 + 0.85 * glyphIntro), 0, 1)
        if (fillAlpha > 0.01) {
          ctx.fillStyle = hexToRgba(p.color, fillAlpha)
          ctx.fillText(g.char, 0, 0)
        }

        // Subtle copper tint flash on kick / drag
        if (g.flash > 0.02 || isDragged) {
          const tintAlpha = clamp(Math.max(g.flash * 0.45, isDragged ? 0.22 : 0), 0, 0.55)
          ctx.fillStyle = hexToRgba(p.accentColor, tintAlpha)
          ctx.fillText(g.char, 0, 0)
        }

        // Dashed vector technical outline
        if (techMix > 0.04) {
          ctx.strokeStyle = hexToRgba(
            isHovered || isDragged || g.flash > 0.25 ? p.accentColor : p.color,
            clamp(techMix * 0.92, 0, 0.95)
          )
          ctx.lineWidth = isHovered || isDragged ? 1.5 : 1.1
          ctx.setLineDash([Math.max(1, p.dashLength), Math.max(1, p.dashGap)])
          ctx.lineDashOffset = dashOffset
          ctx.strokeText(g.char, 0, 0)
          ctx.setLineDash([])
        }

        ctx.restore()

        // CAD selection frame & tiny metric label on hover/drag (or brief intro accent)
        const showBox =
          p.selection &&
          (isHovered || isDragged || (!introDone && p.intro === 'metrics' && glyphIntro > 0.15 && glyphIntro < 0.88))

        if (showBox) {
          const pad = Math.max(4, resolvedFontPx * 0.045)
          const bx = g.baseX + g.x - pad
          const by = g.baseY + g.y - g.ascent - pad
          const bw = g.width + pad * 2
          const bh = g.ascent + g.descent + pad * 2
          drawCornerBrackets(bx, by, bw, bh, p.accentColor, isDragged ? 0.95 : 0.72)

          if (p.labels) {
            ctx.save()
            ctx.font = `500 10px 'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace`
            ctx.fillStyle = hexToRgba(p.accentColor, isDragged ? 0.95 : 0.82)
            ctx.textAlign = 'left'
            ctx.textBaseline = 'bottom'
            const labelText = isDragged
              ? `Δ${Math.round(g.x)},${Math.round(-g.y)}`
              : `${String(i + 1).padStart(2, '0')} · ${Math.round(g.width)}px`
            ctx.fillText(labelText, bx, by - 5)
            ctx.restore()
            ctx.font = `${p.fontWeight} ${resolvedFontPx}px ${p.fontFamily}`
          }
        }
      }

      // Draw pixel specks
      for (let i = 0; i < particles.length; i += 1) {
        const pt = particles[i]
        if (pt.ambient) {
          const g = glyphs[pt.glyphIndex]
          if (!g || g.isSpace) continue
          const drift = sweepActive ? Math.sin(elapsed * 1.4 + pt.phase) : 0
          const distToSweep = Math.abs(g.baseX + g.width / 2 - sweepCenterX)
          const activeAmt = clamp(1 - distToSweep / (sweepHalfWidth * 1.25), 0, 1)
          const isLocal = pt.glyphIndex === hoveredIndex || pt.glyphIndex === dragIndex
          const alpha = (isLocal ? 0.85 : activeAmt * 0.58 + 0.12) * introEase
          if (alpha < 0.04) continue

          const px = g.baseX + g.x + pt.offsetX + drift * 3
          const py = g.baseY + g.y + pt.offsetY + Math.cos(elapsed * 1.1 + pt.phase) * 2
          ctx.fillStyle = hexToRgba(p.accentColor, alpha)
          ctx.fillRect(Math.round(px), Math.round(py), pt.size, pt.size)
        } else {
          const t = pt.life / pt.maxLife
          const alpha = (1 - t) * 0.9
          ctx.fillStyle = hexToRgba(p.accentColor, alpha)
          ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size)
        }
      }

      // Continue loop while anything is active
      if (isVisible && (!introDone || anyMoving || sweepActive || hoveredIndex >= 0 || dragIndex >= 0)) {
        rafId = window.requestAnimationFrame(renderFrame)
      } else {
        rafId = 0
      }
    }

    const schedule = () => {
      if (disposed || !isVisible || rafId) return
      lastTime = performance.now()
      rafId = window.requestAnimationFrame(renderFrame)
    }

    const getLocalCoords = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      }
    }

    const onPointerMove = (event: PointerEvent) => {
      const { x, y } = getLocalCoords(event)
      if (dragIndex >= 0 && event.pointerId === dragPointerId) {
        const g = glyphs[dragIndex]
        if (g) {
          g.x = clamp(x - dragOffsetX - g.baseX, -220, 220)
          g.y = clamp(y - dragOffsetY - g.baseY, -140, 140)
          g.vx = 0
          g.vy = 0
          g.rot = clamp(g.x * 0.0022, -0.28, 0.28)
        }
        pointerMovedDist = Math.max(
          pointerMovedDist,
          Math.hypot(x - pointerDownX, y - pointerDownY)
        )
        schedule()
        return
      }

      const hit = hitTest(x, y)
      if (hit !== hoveredIndex) {
        hoveredIndex = hit
        schedule()
      }
    }

    const onPointerDown = (event: PointerEvent) => {
      const p = propsRef.current
      if (!p.draggable && !p.clickKick) return
      const { x, y } = getLocalCoords(event)
      pointerDownX = x
      pointerDownY = y
      pointerMovedDist = 0

      const hit = hitTest(x, y)
      hoveredIndex = hit

      if (p.draggable && hit >= 0) {
        dragIndex = hit
        dragPointerId = event.pointerId
        const g = glyphs[hit]
        dragOffsetX = x - (g.baseX + g.x)
        dragOffsetY = y - (g.baseY + g.y)
        setIsDragging(true)
        try {
          canvas.setPointerCapture(event.pointerId)
        } catch {
          // Ignore pointer capture errors on synthetic events
        }
        schedule()
      } else if (p.clickKick) {
        triggerKick(hit, x, y)
      }
    }

    const onPointerUp = (event: PointerEvent) => {
      const { x, y } = getLocalCoords(event)
      const wasDragIndex = dragIndex

      if (dragIndex >= 0 && event.pointerId === dragPointerId) {
        try {
          canvas.releasePointerCapture(event.pointerId)
        } catch {
          // Ignore
        }
        dragIndex = -1
        dragPointerId = null
        setIsDragging(false)
      }

      if (propsRef.current.clickKick && pointerMovedDist < 6 && wasDragIndex >= 0) {
        triggerKick(wasDragIndex, x, y)
      } else {
        schedule()
      }
    }

    const onPointerLeave = () => {
      if (dragIndex < 0 && hoveredIndex !== -1) {
        hoveredIndex = -1
        schedule()
      }
    }

    const resizeObserver = new ResizeObserver(() => {
      layout()
      schedule()
    })
    resizeObserver.observe(container)

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        isVisible = Boolean(entry?.isIntersecting)
        if (isVisible) {
          schedule()
        } else if (rafId) {
          window.cancelAnimationFrame(rafId)
          rafId = 0
        }
      },
      { threshold: 0.05 }
    )
    intersectionObserver.observe(container)

    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointercancel', onPointerUp)
    canvas.addEventListener('pointerleave', onPointerLeave)

    layout()
    introStart = performance.now()
    redrawRef.current = schedule
    schedule()

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) {
          layout()
          schedule()
        }
      })
    }

    return () => {
      disposed = true
      redrawRef.current = null
      if (rafId) window.cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerUp)
      canvas.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [text, fontFamily, fontWeight, fontSize, letterSpacing, align, intro, introDuration, specks])

  useEffect(() => {
    redrawRef.current?.()
  }, [color, accentColor, reveal, dashLength, dashGap, selection, labels, draggable, bounce, sweep, speed, clickKick, guides])

  const classes = [
    'tech-text',
    draggable ? 'tech-text--draggable' : '',
    isDragging ? 'tech-text--dragging' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div ref={containerRef} className={classes} style={style} role="img" aria-label={text}>
      <canvas ref={canvasRef} className="tech-text__canvas" aria-hidden="true" />
      <span className="tech-text__sr">{text}</span>
    </div>
  )
}
