import { useMemo } from 'react'
import { motion, useReducedMotion, type MotionValue } from 'framer-motion'

// Deterministic hash for stable banknote stippling & line modulation
function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

// Crisp far mountain skyline — jagged alpine peaks fading gently across the horizon
function mountainFarY(x: number): number {
  const t = x / 1440
  const peak1 = Math.exp(-Math.pow((t - 0.14) / 0.12, 2)) * 58
  const peak2 = Math.exp(-Math.pow((t - 0.36) / 0.14, 2)) * 78
  const peak3 = Math.exp(-Math.pow((t - 0.56) / 0.11, 2)) * 66
  const peak4 = Math.exp(-Math.pow((t - 0.78) / 0.15, 2)) * 96
  const peak5 = Math.exp(-Math.pow((t - 0.94) / 0.1, 2)) * 54
  const crag =
    Math.sin(x * 0.031) * 4.5 +
    Math.cos(x * 0.072 + 1.1) * 2.2
  return 238 - peak1 - peak2 - peak3 - peak4 - peak5 + crag
}

// Mid-ground mountain range with stronger relief and broad passes
function mountainMidY(x: number): number {
  const t = x / 1440
  const p1 = Math.exp(-Math.pow((t - 0.08) / 0.11, 2)) * 46
  const p2 = Math.exp(-Math.pow((t - 0.44) / 0.15, 2)) * 62
  const p3 = Math.exp(-Math.pow((t - 0.69) / 0.13, 2)) * 74
  const p4 = Math.exp(-Math.pow((t - 0.91) / 0.12, 2)) * 52
  const detail = Math.sin(x * 0.022 + 0.5) * 6 + Math.cos(x * 0.055) * 2.5
  return 276 - p1 - p2 - p3 - p4 + detail
}

// Sweeping dune crest 1 (mid-foreground)
function duneBackY(x: number): number {
  const t = x / 1440
  return (
    302 -
    Math.sin(t * Math.PI * 1.45 - 0.25) * 34 -
    Math.cos(t * Math.PI * 3.1 + 0.4) * 14 +
    Math.exp(-Math.pow((t - 0.74) / 0.18, 2)) * -18
  )
}

// Sweeping dune crest 2 (primary foreground ridge holding the compass)
function duneFrontY(x: number): number {
  const t = x / 1440
  return (
    342 -
    Math.cos(t * Math.PI * 1.25 - 0.3) * 32 -
    Math.sin(t * Math.PI * 2.6 + 0.8) * 18 +
    (t > 0.52 ? (t - 0.52) * 38 : 0)
  )
}

// Cloud density envelope in [0, 1] for horizontal banknote sky bands
function cloudDensity(x: number, y: number): number {
  const c1 = Math.exp(-Math.pow((x - 1020) / 230, 2) - Math.pow((y - 98) / 30, 2))
  const c2 = Math.exp(-Math.pow((x - 1245) / 140, 2) - Math.pow((y - 128) / 24, 2))
  const c3 = Math.exp(-Math.pow((x - 810) / 135, 2) - Math.pow((y - 134) / 20, 2))
  const c4 = Math.exp(-Math.pow((x - 280) / 195, 2) - Math.pow((y - 140) / 22, 2))
  const c5 = Math.exp(-Math.pow((x - 105) / 120, 2) - Math.pow((y - 166) / 16, 2))
  const c6 = Math.exp(-Math.pow((x - 590) / 150, 2) - Math.pow((y - 156) / 16, 2))
  const ripple = 0.86 + 0.22 * Math.sin(x * 0.028 + y * 0.07)
  return Math.min(1, (c1 * 1.05 + c2 * 0.9 + c3 * 0.72 + c4 * 0.65 + c5 * 0.5 + c6 * 0.38) * ripple)
}

function buildPolyline(fn: (x: number) => number, step = 12, yOffset = 0, waveAmp = 0): string {
  const pts: string[] = []
  for (let x = 0; x <= 1440; x += step) {
    const y = fn(x) + yOffset + (waveAmp ? Math.sin(x * 0.013 + yOffset * 0.07) * waveAmp : 0)
    pts.push(`${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)}`)
  }
  return pts.join(' ')
}

function buildClosedHill(fn: (x: number) => number, step = 12): string {
  return `${buildPolyline(fn, step)} L1440 460 L0 460 Z`
}

interface EngravingFooterArtProps {
  needleAngle?: MotionValue<number> | number
  parallaxFar?: MotionValue<number> | number
  parallaxMid?: MotionValue<number> | number
  parallaxFront?: MotionValue<number> | number
}

export default function EngravingFooterArt({
  needleAngle = 24,
  parallaxFar = 0,
  parallaxMid = 0,
  parallaxFront = 0,
}: EngravingFooterArtProps) {
  const reduced = useReducedMotion()
  // Parallel horizontal engraved sky & cloud lines that thicken and thin
  const skyLines = useMemo(() => {
    const segs: { x1: number; x2: number; y: number; w: number; o: number }[] = []
    for (let y = 52; y <= 238; y += 5) {
      let start: number | null = null
      let accW = 0
      let accO = 0
      let count = 0
      const step = 12
      for (let x = 0; x <= 1440; x += step) {
        const d = cloudDensity(x, y)
        const horizonWash = y > 170 ? Math.max(0, (y - 170) / 72) * 0.24 : 0
        const v = d + horizonWash
        const abovePeaks = y < mountainFarY(x) + 10
        if (abovePeaks && v > 0.14) {
          if (start === null) start = x
          accW += 0.42 + v * 1.72
          accO += Math.min(0.85, 0.2 + v * 0.68)
          count++
        } else if (start !== null) {
          segs.push({ x1: start, x2: x, y, w: accW / count, o: accO / count })
          start = null
          accW = 0
          accO = 0
          count = 0
        }
      }
      if (start !== null && count > 0) {
        segs.push({ x1: start, x2: 1440, y, w: accW / count, o: accO / count })
      }
    }
    return segs
  }, [])

  // Diagonal engraved shadow-face hatching on the right (leeward) slopes of mountains
  const mountainHatches = useMemo(() => {
    const buildSlopeHatch = (
      fn: (x: number) => number,
      spacing: number,
      dropLen: number,
      slopeThreshold: number
    ) => {
      const lines: { x1: number; y1: number; x2: number; y2: number; o: number; w: number }[] = []
      for (let x = 8; x < 1432; x += spacing) {
        const y0 = fn(x)
        const yNext = fn(x + 8)
        const dy = yNext - y0 // positive = facing right (shadow side!)
        if (dy > slopeThreshold) {
          const depth = Math.min(1, (dy - slopeThreshold) / 3.2)
          const len = dropLen * (0.45 + depth * 0.75) * (0.85 + hash(x * 1.9) * 0.3)
          lines.push({
            x1: x,
            y1: y0 + 1,
            x2: x + len * 0.52,
            y2: y0 + len,
            o: 0.28 + depth * 0.48,
            w: 0.55 + depth * 0.55,
          })
          // Subtle secondary parallel stroke for deeper shadow ridges
          if (depth > 0.45) {
            lines.push({
              x1: x + 2.6,
              y1: y0 + 4,
              x2: x + 2.6 + len * 0.36,
              y2: y0 + 4 + len * 0.68,
              o: 0.2 + depth * 0.32,
              w: 0.48,
            })
          }
        }
      }
      return lines
    }

    return {
      far: buildSlopeHatch(mountainFarY, 7, 54, 0.35),
      mid: buildSlopeHatch(mountainMidY, 6, 68, 0.28),
    }
  }, [])

  // Flowing contour lines across mountains & sculptural dunes
  const contours = useMemo(() => {
    const far: string[] = []
    for (let i = 0; i < 6; i++) far.push(buildPolyline(mountainFarY, 14, i * 8.5, 1.5))

    const mid: string[] = []
    for (let i = 0; i < 8; i++) mid.push(buildPolyline(mountainMidY, 14, i * 9, 2))

    const dunesBack: string[] = []
    for (let i = 0; i < 11; i++) dunesBack.push(buildPolyline(duneBackY, 18, i * 7.8, 2.8))

    const dunesFront: string[] = []
    for (let i = 0; i < 18; i++) dunesFront.push(buildPolyline(duneFrontY, 18, i * 7.6, 3.2))

    return {
      far,
      mid,
      dunesBack,
      dunesFront,
      farFill: buildClosedHill(mountainFarY, 12),
      midFill: buildClosedHill(mountainMidY, 12),
      duneBackFill: buildClosedHill(duneBackY, 16),
      duneFrontFill: buildClosedHill(duneFrontY, 16),
    }
  }, [])

  // Directional dune shadow-face strokes on leeward slopes
  const duneRibs = useMemo(() => {
    const buildRibs = (fn: (x: number) => number, spacing: number, maxLen: number) => {
      const list: { d: string; o: number; w: number }[] = []
      for (let x = 0; x < 1440; x += spacing) {
        const y0 = fn(x)
        const dy = fn(x + 12) - y0
        if (dy > 0.2) {
          const strength = Math.min(1, dy / 3.8)
          const len = maxLen * (0.4 + strength * 0.8)
          const cx = x + len * 0.42
          const cy = y0 + len * 0.55
          const x2 = x + len * 0.88
          const y2 = y0 + len * 0.85
          list.push({
            d: `M${x} ${y0.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
            o: 0.16 + strength * 0.38,
            w: 0.5 + strength * 0.45,
          })
        }
      }
      return list
    }
    return {
      back: buildRibs(duneBackY, 9, 46),
      front: buildRibs(duneFrontY, 8, 56),
    }
  }, [])

  // Fine banknote stipple dots concentrated on foreground dunes
  const stippleDots = useMemo(() => {
    const dots: { cx: number; cy: number; r: number; o: number }[] = []
    for (let i = 0; i < 1200; i++) {
      const x = hash(i * 3.17) * 1440
      const top = duneFrontY(x)
      const y = top + 2 + Math.pow(hash(i * 5.71), 0.78) * (458 - top)
      if (y > 456) continue
      const r = 0.5 + hash(i * 11.3) * 0.9
      const o = 0.18 + hash(i * 7.9) * 0.5
      dots.push({ cx: Number(x.toFixed(1)), cy: Number(y.toFixed(1)), r: Number(r.toFixed(2)), o: Number(o.toFixed(2)) })
    }
    return dots
  }, [])

  // Carved stone waypoints linking the winding route through the dune valley
  const waypoints = [
    { x: 642, y: 318, s: 1.05 },
    { x: 772, y: 342, s: 1.18 },
    { x: 924, y: 316, s: 0.95 },
    { x: 1068, y: 294, s: 0.78 },
    { x: 1192, y: 274, s: 0.6 },
    { x: 1300, y: 262, s: 0.45 },
  ]

  // Geometric tick marks around compass bezel (ZERO letters, ZERO numbers)
  const ticks = useMemo(() => {
    const list: { x1: number; y1: number; x2: number; y2: number; w: number }[] = []
    for (let i = 0; i < 48; i++) {
      const angle = (i / 48) * Math.PI * 2
      const isMajor = i % 12 === 0
      const isMid = i % 6 === 0
      const rOuter = 66
      const rInner = isMajor ? 53 : isMid ? 57 : 61
      list.push({
        x1: Math.cos(angle) * rInner,
        y1: Math.sin(angle) * rInner,
        x2: Math.cos(angle) * rOuter,
        y2: Math.sin(angle) * rOuter,
        w: isMajor ? 1.85 : isMid ? 1.25 : 0.75,
      })
    }
    return list
  }, [])

  return (
    <svg
      viewBox="0 0 1440 460"
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none block h-auto w-full select-none"
      aria-hidden="true"
    >
      {/* Subtle distant printed horizon wash */}
      <defs>
        <linearGradient id="engraving-horizon-tint" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--engraving-wash)" stopOpacity="0" />
          <stop offset="65%" stopColor="var(--engraving-wash)" stopOpacity="0.16" />
          <stop offset="100%" stopColor="var(--engraving-wash)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="0" y="130" width="1440" height="145" fill="url(#engraving-horizon-tint)" />

      {/* Delicate surveyor's latitude arc across the mountain sky */}
      <path
        d="M 110 214 Q 720 62 1330 214"
        fill="none"
        stroke="var(--engraving-accent)"
        strokeWidth="0.85"
        strokeDasharray="3 9"
        strokeOpacity="0.42"
      />
      <circle cx="720" cy="138" r="2.2" fill="var(--engraving-accent)" opacity="0.58" />

      {/* Parallel banknote-engraved sky & cloud bands */}
      <g stroke="currentColor" strokeLinecap="round" fill="none">
        {skyLines.map((s, i) => (
          <line
            key={i}
            x1={s.x1}
            y1={s.y}
            x2={s.x2}
            y2={s.y}
            strokeWidth={s.w.toFixed(2)}
            strokeOpacity={s.o.toFixed(2)}
          />
        ))}
      </g>

      {/* Far alpine mountain range */}
      <motion.g style={reduced ? undefined : { y: parallaxFar }}>
        <path d={contours.farFill} fill="var(--engraving-paper)" />
        <g stroke="currentColor" fill="none">
          {contours.far.map((d, i) => (
            <path
              key={`mf-${i}`}
              d={d}
              strokeWidth={i === 0 ? 1.3 : 0.52}
              strokeOpacity={i === 0 ? 0.68 : Math.max(0.1, 0.28 - i * 0.032)}
            />
          ))}
        </g>
        {/* Shadow-side slope hatching on far peaks */}
        <g stroke="currentColor" strokeLinecap="round">
          {mountainHatches.far.map((h, i) => (
            <line
              key={`mfh-${i}`}
              x1={h.x1}
              y1={h.y1}
              x2={h.x2}
              y2={h.y2}
              strokeWidth={h.w.toFixed(2)}
              strokeOpacity={h.o.toFixed(2)}
            />
          ))}
        </g>
      </motion.g>

      {/* Mid-ground mountain range */}
      <motion.g style={reduced ? undefined : { y: parallaxMid }}>
        <path d={contours.midFill} fill="var(--engraving-paper)" />
        <g stroke="currentColor" fill="none">
          {contours.mid.map((d, i) => (
            <path
              key={`mm-${i}`}
              d={d}
              strokeWidth={i === 0 ? 1.55 : 0.62}
              strokeOpacity={i === 0 ? 0.8 : Math.max(0.12, 0.34 - i * 0.03)}
            />
          ))}
        </g>
        {/* Crisp shadow-side hatching on mid mountains */}
        <g stroke="currentColor" strokeLinecap="round">
          {mountainHatches.mid.map((h, i) => (
            <line
              key={`mmh-${i}`}
              x1={h.x1}
              y1={h.y1}
              x2={h.x2}
              y2={h.y2}
              strokeWidth={h.w.toFixed(2)}
              strokeOpacity={h.o.toFixed(2)}
            />
          ))}
        </g>
      </motion.g>

      {/* Mid-foreground sweeping dune bank */}
      <motion.g style={reduced ? undefined : { y: parallaxFront }}>
        <path d={contours.duneBackFill} fill="var(--engraving-paper)" />
      <g stroke="currentColor" fill="none">
        {contours.dunesBack.map((d, i) => (
          <path
            key={`db-${i}`}
            d={d}
            strokeWidth={i === 0 ? 1.6 : 0.64}
            strokeOpacity={i === 0 ? 0.82 : Math.max(0.14, 0.35 - i * 0.022)}
          />
        ))}
        {duneRibs.back.map((rib, i) => (
          <path
            key={`dbr-${i}`}
            d={rib.d}
            strokeWidth={rib.w.toFixed(2)}
            strokeOpacity={rib.o.toFixed(2)}
          />
        ))}
      </g>

      {/* Winding surveyor's route linking waypoints through the dune valley */}
      <path
        d="M 432 374 C 520 356, 580 326, 642 318 C 708 310, 730 348, 772 342 C 836 334, 868 324, 924 316 C 984 306, 1020 302, 1068 294 C 1122 286, 1148 280, 1192 274 C 1244 268, 1280 264, 1368 250"
        stroke="var(--engraving-accent)"
        strokeWidth="2.3"
        strokeDasharray="6 6"
        strokeLinecap="round"
        strokeOpacity="0.78"
        fill="none"
      />
      <path
        d="M 432 382 C 522 364, 582 334, 642 326 C 708 318, 730 356, 772 350 C 836 342, 868 332, 924 324 C 984 314, 1020 310, 1068 302 C 1122 294, 1148 288, 1192 282 C 1244 276, 1280 272, 1368 258"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.34"
        fill="none"
      />

      {/* Primary foreground sculptural dunes */}
      <path d={contours.duneFrontFill} fill="var(--engraving-paper)" />
      <g stroke="currentColor" fill="none">
        {contours.dunesFront.map((d, i) => (
          <path
            key={`df-${i}`}
            d={d}
            strokeWidth={i === 0 ? 1.85 : 0.7}
            strokeOpacity={i === 0 ? 0.9 : Math.max(0.14, 0.36 - i * 0.014)}
          />
        ))}
        {duneRibs.front.map((rib, i) => (
          <path
            key={`dfr-${i}`}
            d={rib.d}
            strokeWidth={rib.w.toFixed(2)}
            strokeOpacity={rib.o.toFixed(2)}
          />
        ))}
      </g>

      {/* Fine banknote stipple dots across foreground dunes */}
      <g fill="currentColor">
        {stippleDots.map((dot, i) => (
          <circle key={i} cx={dot.cx} cy={dot.cy} r={dot.r} opacity={dot.o} />
        ))}
      </g>

      {/* Small carved stone waypoints along the route */}
      {waypoints.map((wp, i) => (
        <g key={i} transform={`translate(${wp.x}, ${wp.y}) scale(${wp.s})`}>
          <ellipse cx="4" cy="4" rx="11" ry="3.2" fill="currentColor" opacity="0.24" />
          <path
            d="M -6 3 L -4.5 -18 L 0 -24 L 4.5 -18 L 6 3 Z"
            fill="var(--engraving-paper)"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M 0 -24 L 0 3" stroke="currentColor" strokeWidth="1" opacity="0.7" />
          <line x1="1.5" y1="-16" x2="4.2" y2="-16" stroke="currentColor" strokeWidth="0.8" opacity="0.78" />
          <line x1="1.5" y1="-11" x2="4.7" y2="-11" stroke="currentColor" strokeWidth="0.8" opacity="0.78" />
          <line x1="1.5" y1="-6" x2="5.1" y2="-6" stroke="currentColor" strokeWidth="0.8" opacity="0.78" />
          <line x1="1.5" y1="-1" x2="5.5" y2="-1" stroke="currentColor" strokeWidth="0.8" opacity="0.78" />
        </g>
      ))}

      {/* Subtle engraved foreground grass tufts grounding the compass ridge */}
      <g stroke="currentColor" strokeWidth="1.05" strokeLinecap="round" fill="none" opacity="0.58">
        <path d="M 248 394 Q 238 370 226 356" />
        <path d="M 250 396 Q 246 368 242 348" />
        <path d="M 252 396 Q 258 372 266 360" />
        <path d="M 476 382 Q 486 360 498 348" />
        <path d="M 478 384 Q 482 362 480 344" />
        <path d="M 474 384 Q 466 366 458 358" />
        <path d="M 1118 392 Q 1128 372 1140 362" />
        <path d="M 1120 394 Q 1122 374 1118 356" />
      </g>

      {/* Large ornate brass-style surveyor's compass resting on the foreground dune ridge */}
      <g transform="translate(362, 344) rotate(-6)">
        <ellipse cx="8" cy="54" rx="92" ry="18" fill="currentColor" opacity="0.16" />
        <ellipse cx="4" cy="52" rx="74" ry="11" fill="currentColor" opacity="0.22" />

        <circle cx="0" cy="-94" r="14" fill="none" stroke="var(--engraving-accent)" strokeWidth="3.2" />
        <circle cx="0" cy="-94" r="10" fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.65" />
        <rect
          x="-7"
          y="-84"
          width="14"
          height="10"
          rx="2"
          fill="var(--engraving-paper)"
          stroke="var(--engraving-accent)"
          strokeWidth="1.8"
        />

        <g transform="scale(1, 0.78)">
          <circle cx="0" cy="6" r="82" fill="currentColor" opacity="0.92" />
          <circle cx="0" cy="0" r="82" fill="var(--engraving-paper)" stroke="var(--engraving-accent)" strokeWidth="2.5" />
          <circle cx="0" cy="0" r="76" fill="none" stroke="currentColor" strokeWidth="1.1" opacity="0.72" />
          <circle cx="0" cy="0" r="69" fill="none" stroke="var(--engraving-accent)" strokeWidth="1.35" opacity="0.88" />
          <circle cx="0" cy="0" r="50" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.62" />
          <circle
            cx="0"
            cy="0"
            r="42"
            fill="none"
            stroke="var(--engraving-accent)"
            strokeWidth="0.6"
            strokeDasharray="2 3.5"
            opacity="0.58"
          />

          <g stroke="currentColor">
            {ticks.map((t, i) => (
              <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} strokeWidth={t.w} />
            ))}
          </g>

          <g stroke="currentColor" strokeWidth="0.95" strokeLinejoin="round">
            {[45, 135, 225, 315].map((deg) => (
              <g key={deg} transform={`rotate(${deg})`}>
                <path d="M 0 -38 L 6 -8 L 0 0 Z" fill="currentColor" opacity="0.85" />
                <path d="M 0 -38 L -6 -8 L 0 0 Z" fill="var(--engraving-paper)" />
              </g>
            ))}
            <motion.g
              style={
                reduced
                  ? undefined
                  : { rotate: needleAngle, transformOrigin: '0px 0px' }
              }
            >
              <path d="M 0 -58 L 9 -6 L 0 0 Z" fill="var(--engraving-accent)" />
              <path d="M 0 -58 L -9 -6 L 0 0 Z" fill="var(--engraving-paper)" />
              <path d="M 0 58 L 9 6 L 0 0 Z" fill="var(--engraving-paper)" />
              <path d="M 0 58 L -9 6 L 0 0 Z" fill="currentColor" opacity="0.34" />
            </motion.g>
          </g>

          <circle cx="0" cy="0" r="6.5" fill="var(--engraving-paper)" stroke="var(--engraving-accent)" strokeWidth="2" />
          <circle cx="0" cy="0" r="2.2" fill="var(--engraving-accent)" />
        </g>
      </g>
      </motion.g>
    </svg>
  )
}
