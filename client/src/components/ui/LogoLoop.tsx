import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './LogoLoop.css'

export type LogoNodeItem = {
  node: React.ReactNode
  href?: string
  title?: string
  ariaLabel?: string
  name?: string
}

export type LogoImageItem = {
  src: string
  alt?: string
  href?: string
  title?: string
  srcSet?: string
  sizes?: string
  width?: number
  height?: number
  name?: string
}

export type LogoItem = LogoNodeItem | LogoImageItem

export type LogoLoopLabels = boolean | 'inline' | 'below' | 'tooltip'

export interface LogoLoopProps {
  logos: LogoItem[]
  speed?: number
  direction?: 'left' | 'right' | 'up' | 'down'
  width?: number | string
  logoHeight?: number
  gap?: number
  pauseOnHover?: boolean
  hoverSpeed?: number
  fadeOut?: boolean
  fadeOutColor?: string
  scaleOnHover?: boolean
  labels?: LogoLoopLabels
  draggable?: boolean
  muted?: boolean | number
  intro?: boolean
  scrollBoost?: number
  ariaLabel?: string
  className?: string
  style?: React.CSSProperties
  renderItem?: (item: LogoItem, key: React.Key) => React.ReactNode
}

const ANIMATION_CONFIG = {
  SMOOTH_TAU: 0.22,
  FLING_TAU: 0.55,
  SCROLL_DECAY_TAU: 0.3,
  MIN_COPIES: 2,
  COPY_HEADROOM: 2,
  DRAG_THRESHOLD_PX: 5,
  MAX_DT: 0.05,
  MAX_FLING_VELOCITY: 1800,
  MAX_SCROLL_BOOST: 360,
}

const isNodeItem = (item: LogoItem): item is LogoNodeItem => 'node' in item

const getItemLabel = (item: LogoItem): string | undefined => {
  if (item.title) return item.title
  if (item.name) return item.name
  if (isNodeItem(item)) return item.ariaLabel
  return item.alt
}

const toCssLength = (value?: number | string): string | undefined =>
  typeof value === 'number' ? `${value}px` : value

const cx = (...parts: Array<string | false | null | undefined>) =>
  parts.filter(Boolean).join(' ')

export const LogoLoop: React.FC<LogoLoopProps> = React.memo(
  ({
    logos,
    speed = 120,
    direction = 'left',
    width = '100%',
    logoHeight = 28,
    gap = 32,
    pauseOnHover,
    hoverSpeed,
    fadeOut = false,
    fadeOutColor,
    scaleOnHover = false,
    labels = false,
    draggable = false,
    muted = false,
    intro = false,
    scrollBoost = 0,
    ariaLabel = 'Partner logos',
    className,
    style,
    renderItem,
  }) => {
    const containerRef = useRef<HTMLDivElement>(null)
    const trackRef = useRef<HTMLDivElement>(null)
    const seqRef = useRef<HTMLUListElement>(null)

    const [seqWidth, setSeqWidth] = useState(0)
    const [seqHeight, setSeqHeight] = useState(0)
    const [copyCount, setCopyCount] = useState(ANIMATION_CONFIG.MIN_COPIES)
    const [isDragging, setIsDragging] = useState(false)

    const isHoveredRef = useRef(false)
    const offsetRef = useRef(0)
    const velocityRef = useRef(0)
    const flingVelocityRef = useRef(0)
    const scrollBoostVelocityRef = useRef(0)
    const rafRef = useRef<number | null>(null)
    const lastTimestampRef = useRef<number | null>(null)
    const lastScrollYRef = useRef<number | null>(null)
    const lastScrollTimeRef = useRef<number | null>(null)

    const dragStateRef = useRef<{
      active: boolean
      moved: boolean
      pointerId: number | null
      startAxis: number
      lastAxis: number
      lastTime: number
      velocity: number
    }>({
      active: false,
      moved: false,
      pointerId: null,
      startAxis: 0,
      lastAxis: 0,
      lastTime: 0,
      velocity: 0,
    })

    const isVertical = direction === 'up' || direction === 'down'

    const effectiveHoverSpeed = useMemo(() => {
      if (hoverSpeed !== undefined) return hoverSpeed
      if (pauseOnHover === true) return 0
      if (pauseOnHover === false) return undefined
      return 0
    }, [hoverSpeed, pauseOnHover])

    const targetVelocity = useMemo(() => {
      const magnitude = Math.abs(speed)
      const directionMultiplier = isVertical
        ? direction === 'up'
          ? 1
          : -1
        : direction === 'left'
          ? 1
          : -1
      const signMultiplier = speed < 0 ? -1 : 1
      return magnitude * directionMultiplier * signMultiplier
    }, [speed, direction, isVertical])

    const resolvedLabels: Exclude<LogoLoopLabels, boolean> | null =
      labels === true ? 'inline' : labels === false ? null : labels

    const mutedOpacity = useMemo(() => {
      if (muted === false || muted === undefined) return 1
      if (muted === true) return 0.55
      return Math.max(0.1, Math.min(1, muted))
    }, [muted])

    const updateDimensions = useCallback(() => {
      const container = containerRef.current
      const seq = seqRef.current
      if (!container || !seq) return

      const containerWidth = container.clientWidth
      const containerHeight =
        container.parentElement?.clientHeight ?? container.clientHeight
      const rect = seq.getBoundingClientRect()

      if (isVertical) {
        const nextHeight = Math.ceil(rect.height)
        if (nextHeight > 0) {
          setSeqHeight(nextHeight)
          const copiesNeeded =
            Math.ceil(Math.max(containerHeight, 1) / nextHeight) +
            ANIMATION_CONFIG.COPY_HEADROOM
          setCopyCount(Math.max(ANIMATION_CONFIG.MIN_COPIES, copiesNeeded))
        }
      } else {
        const nextWidth = Math.ceil(rect.width)
        if (nextWidth > 0) {
          setSeqWidth(nextWidth)
          const copiesNeeded =
            Math.ceil(Math.max(containerWidth, 1) / nextWidth) +
            ANIMATION_CONFIG.COPY_HEADROOM
          setCopyCount(Math.max(ANIMATION_CONFIG.MIN_COPIES, copiesNeeded))
        }
      }
    }, [isVertical])

    useEffect(() => {
      updateDimensions()

      const container = containerRef.current
      const seq = seqRef.current
      const observers: ResizeObserver[] = []

      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(updateDimensions)
        if (container) ro.observe(container)
        if (seq) ro.observe(seq)
        observers.push(ro)
      }

      window.addEventListener('resize', updateDimensions, { passive: true })

      const imgs = seq?.querySelectorAll('img') ?? []
      imgs.forEach((img) => {
        if (!img.complete) {
          img.addEventListener('load', updateDimensions, { once: true })
          img.addEventListener('error', updateDimensions, { once: true })
        }
      })

      return () => {
        observers.forEach((ro) => ro.disconnect())
        window.removeEventListener('resize', updateDimensions)
      }
    }, [logos, gap, logoHeight, resolvedLabels, updateDimensions])

    useEffect(() => {
      if (!scrollBoost || scrollBoost <= 0) return

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (prefersReduced) return

      const onScroll = () => {
        const now = performance.now()
        const y = window.scrollY
        if (lastScrollYRef.current !== null && lastScrollTimeRef.current !== null) {
          const dt = Math.max(0.008, (now - lastScrollTimeRef.current) / 1000)
          const dy = Math.abs(y - lastScrollYRef.current)
          const scrollVel = dy / dt
          const boost = Math.min(
            ANIMATION_CONFIG.MAX_SCROLL_BOOST,
            scrollVel * scrollBoost
          )
          scrollBoostVelocityRef.current = Math.max(
            scrollBoostVelocityRef.current,
            boost
          )
        }
        lastScrollYRef.current = y
        lastScrollTimeRef.current = now
      }

      window.addEventListener('scroll', onScroll, { passive: true })
      return () => window.removeEventListener('scroll', onScroll)
    }, [scrollBoost])

    useEffect(() => {
      const track = trackRef.current
      if (!track) return

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches

      const seqSize = isVertical ? seqHeight : seqWidth
      if (seqSize > 0) {
        offsetRef.current = ((offsetRef.current % seqSize) + seqSize) % seqSize
        const transform = isVertical
          ? `translate3d(0, ${-offsetRef.current}px, 0)`
          : `translate3d(${-offsetRef.current}px, 0, 0)`
        track.style.transform = transform
      }

      if (prefersReduced) {
        return
      }

      const directionSign = targetVelocity === 0 ? 1 : Math.sign(targetVelocity)

      const animate = (timestamp: number) => {
        if (lastTimestampRef.current === null) {
          lastTimestampRef.current = timestamp
        }
        const rawDt = (timestamp - lastTimestampRef.current) / 1000
        const dt = Math.min(ANIMATION_CONFIG.MAX_DT, Math.max(0, rawDt))
        lastTimestampRef.current = timestamp

        const size = isVertical ? seqHeight : seqWidth

        if (size > 0 && !dragStateRef.current.active) {
          const baseTarget =
            isHoveredRef.current && effectiveHoverSpeed !== undefined
              ? effectiveHoverSpeed * directionSign
              : targetVelocity

          if (scrollBoostVelocityRef.current > 0.1) {
            const decay = Math.exp(-dt / ANIMATION_CONFIG.SCROLL_DECAY_TAU)
            scrollBoostVelocityRef.current *= decay
          } else {
            scrollBoostVelocityRef.current = 0
          }

          if (Math.abs(flingVelocityRef.current) > 0.5) {
            const flingDecay = Math.exp(-dt / ANIMATION_CONFIG.FLING_TAU)
            flingVelocityRef.current *= flingDecay
          } else {
            flingVelocityRef.current = 0
          }

          const boostComponent = isHoveredRef.current
            ? 0
            : scrollBoostVelocityRef.current * directionSign
          const desired = baseTarget + boostComponent

          const easing = 1 - Math.exp(-dt / ANIMATION_CONFIG.SMOOTH_TAU)
          velocityRef.current += (desired - velocityRef.current) * easing

          const combinedVelocity = velocityRef.current + flingVelocityRef.current
          let nextOffset = offsetRef.current + combinedVelocity * dt
          nextOffset = ((nextOffset % size) + size) % size
          offsetRef.current = nextOffset

          track.style.transform = isVertical
            ? `translate3d(0, ${-nextOffset}px, 0)`
            : `translate3d(${-nextOffset}px, 0, 0)`
        }

        rafRef.current = requestAnimationFrame(animate)
      }

      rafRef.current = requestAnimationFrame(animate)

      return () => {
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current)
          rafRef.current = null
        }
        lastTimestampRef.current = null
      }
    }, [isVertical, seqWidth, seqHeight, targetVelocity, effectiveHoverSpeed])

    const handleMouseEnter = useCallback(() => {
      isHoveredRef.current = true
    }, [])

    const handleMouseLeave = useCallback(() => {
      isHoveredRef.current = false
    }, [])

    const handlePointerDown = useCallback(
      (e: React.PointerEvent<HTMLDivElement>) => {
        if (!draggable) return
        if (e.button !== 0 && e.pointerType === 'mouse') return

        const axis = isVertical ? e.clientY : e.clientX
        dragStateRef.current = {
          active: true,
          moved: false,
          pointerId: e.pointerId,
          startAxis: axis,
          lastAxis: axis,
          lastTime: performance.now(),
          velocity: 0,
        }
        flingVelocityRef.current = 0
        setIsDragging(true)

        try {
          e.currentTarget.setPointerCapture(e.pointerId)
        } catch {
          // Pointer capture may fail in synthetic events
        }
      },
      [draggable, isVertical]
    )

    const handlePointerMove = useCallback(
      (e: React.PointerEvent<HTMLDivElement>) => {
        if (!draggable || !dragStateRef.current.active) return
        const track = trackRef.current
        const size = isVertical ? seqHeight : seqWidth
        if (!track || size <= 0) return

        const axis = isVertical ? e.clientY : e.clientX
        const delta = axis - dragStateRef.current.lastAxis
        const totalMove = Math.abs(axis - dragStateRef.current.startAxis)
        if (totalMove >= ANIMATION_CONFIG.DRAG_THRESHOLD_PX) {
          dragStateRef.current.moved = true
        }

        const now = performance.now()
        const dt = Math.max(0.008, (now - dragStateRef.current.lastTime) / 1000)
        const instantVel = -delta / dt
        dragStateRef.current.velocity =
          dragStateRef.current.velocity * 0.35 + instantVel * 0.65
        dragStateRef.current.lastAxis = axis
        dragStateRef.current.lastTime = now

        let nextOffset = offsetRef.current - delta
        nextOffset = ((nextOffset % size) + size) % size
        offsetRef.current = nextOffset

        track.style.transform = isVertical
          ? `translate3d(0, ${-nextOffset}px, 0)`
          : `translate3d(${-nextOffset}px, 0, 0)`
      },
      [draggable, isVertical, seqHeight, seqWidth]
    )

    const endDrag = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragStateRef.current.active) return
      const state = dragStateRef.current
      state.active = false

      if (state.moved) {
        const clamped = Math.max(
          -ANIMATION_CONFIG.MAX_FLING_VELOCITY,
          Math.min(ANIMATION_CONFIG.MAX_FLING_VELOCITY, state.velocity)
        )
        flingVelocityRef.current = clamped
      }

      setIsDragging(false)
      if (state.pointerId !== null) {
        try {
          if (e.currentTarget.hasPointerCapture(state.pointerId)) {
            e.currentTarget.releasePointerCapture(state.pointerId)
          }
        } catch {
          // Ignore release errors
        }
        state.pointerId = null
      }
    }, [])

    const handleClickCapture = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
      if (dragStateRef.current.moved) {
        e.preventDefault()
        e.stopPropagation()
        dragStateRef.current.moved = false
      }
    }, [])

    const renderLogoItem = useCallback(
      (item: LogoItem, key: React.Key) => {
        if (renderItem) {
          return (
            <li className="logoloop__item" key={key} role="listitem">
              {renderItem(item, key)}
            </li>
          )
        }

        const labelText = getItemLabel(item)
        const itemAriaLabel = isNodeItem(item)
          ? (item.ariaLabel ?? item.title ?? item.name)
          : (item.alt ?? item.title ?? item.name)

        const mark = isNodeItem(item) ? (
          <span className="logoloop__node" aria-hidden={Boolean(item.href && !item.ariaLabel)}>
            {item.node}
          </span>
        ) : (
          <img
            className="logoloop__image"
            src={item.src}
            srcSet={item.srcSet}
            sizes={item.sizes}
            width={item.width}
            height={item.height}
            alt={item.alt ?? ''}
            title={item.title}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        )

        const inner = (
          <span
            className={cx(
              'logoloop__item-inner',
              resolvedLabels === 'below' && 'logoloop__item-inner--below'
            )}
          >
            {mark}
            {labelText && (resolvedLabels === 'inline' || resolvedLabels === 'below') && (
              <span className="logoloop__label">{labelText}</span>
            )}
          </span>
        )

        const content = item.href ? (
          <a
            className="logoloop__link"
            href={item.href}
            aria-label={itemAriaLabel || labelText || 'Logo link'}
            target="_blank"
            rel="noreferrer noopener"
            draggable={false}
          >
            {inner}
          </a>
        ) : (
          inner
        )

        return (
          <li className="logoloop__item" key={key} role="listitem">
            {content}
            {labelText && resolvedLabels === 'tooltip' && (
              <span className="logoloop__label--tooltip" aria-hidden="true">
                {labelText}
              </span>
            )}
          </li>
        )
      },
      [renderItem, resolvedLabels]
    )

    const logoLists = useMemo(
      () =>
        Array.from({ length: copyCount }, (_, copyIndex) => (
          <ul
            className="logoloop__list"
            key={`copy-${copyIndex}`}
            role="list"
            aria-hidden={copyIndex > 0}
            ref={copyIndex === 0 ? seqRef : undefined}
          >
            {logos.map((item, itemIndex) =>
              renderLogoItem(item, `${copyIndex}-${itemIndex}`)
            )}
          </ul>
        )),
      [copyCount, logos, renderLogoItem]
    )

    const rootClassName = useMemo(
      () =>
        cx(
          'logoloop',
          isVertical && 'logoloop--vertical',
          fadeOut && (fadeOutColor ? 'logoloop--fade-color' : 'logoloop--fade'),
          scaleOnHover && 'logoloop--scale-hover',
          muted !== false && muted !== undefined && 'logoloop--muted',
          draggable && 'logoloop--draggable',
          isDragging && 'logoloop--dragging',
          intro && 'logoloop--intro',
          className
        ),
      [isVertical, fadeOut, fadeOutColor, scaleOnHover, muted, draggable, isDragging, intro, className]
    )

    const containerStyle = useMemo(
      (): React.CSSProperties => ({
        width: isVertical
          ? toCssLength(width) === '100%'
            ? undefined
            : toCssLength(width)
          : (toCssLength(width) ?? '100%'),
        '--logoloop-gap': `${gap}px`,
        '--logoloop-logoHeight': `${logoHeight}px`,
        '--logoloop-muted': `${mutedOpacity}`,
        ...(fadeOutColor ? { '--logoloop-fadeColor': fadeOutColor } : {}),
        ...style,
      } as React.CSSProperties),
      [isVertical, width, gap, logoHeight, mutedOpacity, fadeOutColor, style]
    )

    return (
      <div
        ref={containerRef}
        className={rootClassName}
        style={containerStyle}
        role="region"
        aria-label={ariaLabel}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={handleClickCapture}
      >
        <div className="logoloop__track" ref={trackRef}>
          {logoLists}
        </div>
      </div>
    )
  }
)

LogoLoop.displayName = 'LogoLoop'

export default LogoLoop
