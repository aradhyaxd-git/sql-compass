import { useMemo } from 'react'

// Deterministic hash for stable banknote stippling & engraved line modulation
function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

// Smooth hill elevation curve across x in [0, 1440]
function ridgeY(x: number): number {
  const t = x / 1440
  return (
    296 -
    Math.sin(t * Math.PI * 1.15 - 0.15) * 44 -
    Math.cos(t * Math.PI * 2.8 + 0.6) * 16 +
    (t > 0.55 ? (t - 0.55) * 58 : 0)
  )
}

function farHillY(x: number): number {
  const t = x / 1440
  return (
    252 -
    Math.sin(t * Math.PI * 1.4 + 0.7) * 32 -
    Math.sin(t * Math.PI * 3.1 + 1.2) * 10
  )
}

function distantRidgeY(x: number): number {
  const t = x / 1440
  return 222 - Math.cos(t * Math.PI * 1.8 - 0.4) * 20 - Math.sin(t * Math.PI * 4.2) * 5
}

// Cloud envelope density in [0, 1] at (x, y) — forms wide horizontal banknote cloud banks
function cloudDensity(x: number, y: number): number {
  const c1 = Math.exp(-Math.pow((x - 980) / 210, 2) - Math.pow((y - 102) / 34, 2))
  const c2 = Math.exp(-Math.pow((x - 1185) / 145, 2) - Math.pow((y - 134) / 26, 2))
  const c3 = Math.exp(-Math.pow((x - 840) / 120, 2) - Math.pow((y - 138) / 22, 2))
  const c4 = Math.exp(-Math.pow((x - 310) / 185, 2) - Math.pow((y - 148) / 24, 2))
  const c5 = Math.exp(-Math.pow((x - 120) / 125, 2) - Math.pow((y - 172) / 18, 2))
  const c6 = Math.exp(-Math.pow((x - 630) / 170, 2) - Math.pow((y - 166) / 18, 2))
  const ripple = 0.85 + 0.25 * Math.sin(x * 0.025 + y * 0.08)
  return Math.min(1, (c1 * 1.05 + c2 * 0.9 + c3 * 0.72 + c4 * 0.65 + c5 * 0.55 + c6 * 0.42) * ripple)
}

export default function EngravingFooterArt() {
  const skyLines = useMemo(() => {
    const segs: { x1: number; x2: number; y: number; w: number; o: number }[] = []
    for (let y = 58; y <= 232; y += 5.2) {
      let start: number | null = null
      let accW = 0
      let accO = 0
      let count = 0
      const step = 12
      for (let x = 0; x <= 1440; x += step) {
        const d = cloudDensity(x, y)
        const baseHorizon = y > 176 ? Math.max(0, (y - 176) / 72) * 0.26 : 0
        const v = d + baseHorizon
        const aboveHill = y < distantRidgeY(x) + 12
        if (aboveHill && v > 0.14) {
          if (start === null) start = x
          accW += 0.45 + v * 1.75
          accO += Math.min(0.88, 0.22 + v * 0.72)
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

  const contours = useMemo(() => {
    const makePath = (fn: (x: number) => number, yOffset: number, amp = 1) => {
      const pts: string[] = []
      for (let x = 0; x <= 1440; x += 24) {
        const base = fn(x)
        const y = base + yOffset + Math.sin(x * 0.011 + yOffset * 0.06) * 2.5 * amp
        pts.push(`${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)}`)
      }
      return pts.join(' ')
    }

    const distant: string[] = []
    for (let i = 0; i < 6; i++) distant.push(makePath(distantRidgeY, i * 7.5, 0.6))

    const mid: string[] = []
    for (let i = 0; i < 9; i++) mid.push(makePath(farHillY, i * 8.2, 0.85))

    const fore: string[] = []
    for (let i = 0; i < 16; i++) fore.push(makePath(ridgeY, i * 9.5, 1))

    return { distant, mid, fore }
  }, [])

  const stippleDots = useMemo(() => {
    const dots: { cx: number; cy: number; r: number; o: number }[] = []
    for (let i = 0; i < 980; i++) {
      const x = hash(i * 3.1) * 1440
      const groundTop = ridgeY(x)
      const y = groundTop + 3 + Math.pow(hash(i * 5.7), 0.72) * (420 - groundTop)
      if (y > 418) continue
      const r = 0.55 + hash(i * 11.3) * 0.95
      const o = 0.22 + hash(i * 7.9) * 0.52
      dots.push({ cx: Number(x.toFixed(1)), cy: Number(y.toFixed(1)), r: Number(r.toFixed(2)), o: Number(o.toFixed(2)) })
    }
    return dots
  }, [])

  // Small stone waypoints along the winding trail across the valley
  const waypoints = [
    { x: 640, y: 292, s: 1.0 },
    { x: 760, y: 318, s: 1.15 },
    { x: 905, y: 296, s: 0.95 },
    { x: 1045, y: 278, s: 0.8 },
    { x: 1170, y: 256, s: 0.62 },
    { x: 1280, y: 242, s: 0.48 },
  ]

  // Geometric tick marks around compass bezel (NO letters, NO numbers)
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
        w: isMajor ? 1.8 : isMid ? 1.25 : 0.75,
      })
    }
    return list
  }, [])

  return (
    <svg
      viewBox="0 0 1440 420"
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none block h-auto w-full select-none"
      aria-hidden="true"
    >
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

      {/* Distant topographic ridge */}
      <g stroke="currentColor" fill="none">
        {contours.distant.map((d, i) => (
          <path key={`d-${i}`} d={d} strokeWidth={i === 0 ? 1.1 : 0.55} strokeOpacity={i === 0 ? 0.52 : 0.24 - i * 0.025} />
        ))}
      </g>

      {/* Mid-ground rolling contour hills */}
      <g stroke="currentColor" fill="none">
        {contours.mid.map((d, i) => (
          <path key={`m-${i}`} d={d} strokeWidth={i === 0 ? 1.35 : 0.65} strokeOpacity={i === 0 ? 0.68 : 0.34 - i * 0.022} />
        ))}
      </g>

      {/* Winding route across the hills */}
      <path
        d="M 435 344 C 520 330, 580 302, 640 292 C 705 282, 725 322, 760 318 C 825 312, 855 304, 905 296 C 965 286, 1005 284, 1045 278 C 1105 268, 1135 262, 1170 256 C 1220 248, 1255 245, 1345 232"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeDasharray="6 6"
        strokeLinecap="round"
        strokeOpacity="0.82"
        fill="none"
      />
      <path
        d="M 435 352 C 522 338, 582 310, 640 300 C 705 290, 725 330, 760 326 C 825 320, 855 312, 905 304 C 965 294, 1005 292, 1045 286 C 1105 276, 1135 270, 1170 264 C 1220 256, 1255 253, 1345 239"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.32"
        fill="none"
      />

      {/* Foreground contour ridge */}
      <g stroke="currentColor" fill="none">
        {contours.fore.map((d, i) => (
          <path key={`f-${i}`} d={d} strokeWidth={i === 0 ? 1.75 : 0.72} strokeOpacity={i === 0 ? 0.85 : 0.36 - i * 0.015} />
        ))}
      </g>

      {/* Fine banknote stipple dots across the ground */}
      <g fill="currentColor">
        {stippleDots.map((dot, i) => (
          <circle key={i} cx={dot.cx} cy={dot.cy} r={dot.r} opacity={dot.o} />
        ))}
      </g>

      {/* Small carved stone waypoints along the route */}
      {waypoints.map((wp, i) => (
        <g key={i} transform={`translate(${wp.x}, ${wp.y}) scale(${wp.s})`}>
          {/* Stippled shadow */}
          <ellipse cx="4" cy="4" rx="11" ry="3.2" fill="currentColor" opacity="0.24" />
          {/* Stone cairn / obelisk silhouette (no text) */}
          <path
            d="M -6 3 L -4.5 -18 L 0 -24 L 4.5 -18 L 6 3 Z"
            fill="var(--engraving-paper)"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          {/* Engraved vertical hatching side */}
          <path d="M 0 -24 L 0 3" stroke="currentColor" strokeWidth="1" opacity="0.7" />
          <line x1="1.5" y1="-16" x2="4.2" y2="-16" stroke="currentColor" strokeWidth="0.8" opacity="0.75" />
          <line x1="1.5" y1="-11" x2="4.7" y2="-11" stroke="currentColor" strokeWidth="0.8" opacity="0.75" />
          <line x1="1.5" y1="-6" x2="5.1" y2="-6" stroke="currentColor" strokeWidth="0.8" opacity="0.75" />
          <line x1="1.5" y1="-1" x2="5.5" y2="-1" stroke="currentColor" strokeWidth="0.8" opacity="0.75" />
        </g>
      ))}

      {/* Large ornate brass-style surveyor's compass resting on the foreground ridge */}
      <g transform="translate(362, 314) rotate(-6)">
        {/* Engraved grounding shadow */}
        <ellipse cx="8" cy="54" rx="92" ry="18" fill="currentColor" opacity="0.16" />
        <ellipse cx="4" cy="52" rx="74" ry="11" fill="currentColor" opacity="0.22" />

        {/* Brass carrying ring */}
        <circle cx="0" cy="-94" r="14" fill="none" stroke="currentColor" strokeWidth="3.2" />
        <circle cx="0" cy="-94" r="10" fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.7" />
        <rect x="-7" y="-84" width="14" height="10" rx="2" fill="var(--engraving-paper)" stroke="currentColor" strokeWidth="1.8" />

        {/* Slight perspective tilt for printed depth */}
        <g transform="scale(1, 0.78)">
          {/* Outer engraved bezel rim */}
          <circle cx="0" cy="6" r="82" fill="currentColor" opacity="0.92" />
          <circle cx="0" cy="0" r="82" fill="var(--engraving-paper)" stroke="currentColor" strokeWidth="2.4" />
          <circle cx="0" cy="0" r="76" fill="none" stroke="currentColor" strokeWidth="1.1" opacity="0.8" />
          <circle cx="0" cy="0" r="69" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="50" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.65" />

          {/* Fine concentric engraved dial hatching */}
          <circle cx="0" cy="0" r="42" fill="none" stroke="currentColor" strokeWidth="0.55" strokeDasharray="2 3.5" opacity="0.55" />

          {/* Pure geometric ticks — NO letters or numbers */}
          <g stroke="currentColor">
            {ticks.map((t, i) => (
              <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} strokeWidth={t.w} />
            ))}
          </g>

          {/* Engraved 8-point geometric compass rose */}
          <g stroke="currentColor" strokeWidth="0.95" strokeLinejoin="round">
            {/* Diagonal secondary points */}
            {[45, 135, 225, 315].map((deg) => (
              <g key={deg} transform={`rotate(${deg})`}>
                <path d="M 0 -38 L 6 -8 L 0 0 Z" fill="currentColor" opacity="0.85" />
                <path d="M 0 -38 L -6 -8 L 0 0 Z" fill="var(--engraving-paper)" />
              </g>
            ))}
            {/* Cardinal primary points (pure geometric needle, no letters) */}
            <g transform="rotate(24)">
              {/* North dark engraved half */}
              <path d="M 0 -58 L 9 -6 L 0 0 Z" fill="currentColor" />
              {/* North light half */}
              <path d="M 0 -58 L -9 -6 L 0 0 Z" fill="var(--engraving-paper)" />
              {/* South light half */}
              <path d="M 0 58 L 9 6 L 0 0 Z" fill="var(--engraving-paper)" />
              {/* South hatched engraved half */}
              <path d="M 0 58 L -9 6 L 0 0 Z" fill="currentColor" opacity="0.32" />
            </g>
          </g>

          {/* Center brass pivot pin */}
          <circle cx="0" cy="0" r="6.5" fill="var(--engraving-paper)" stroke="currentColor" strokeWidth="2" />
          <circle cx="0" cy="0" r="2.2" fill="currentColor" />
        </g>
      </g>
    </svg>
  )
}
