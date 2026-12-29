export const DURATION = {
  fast: 0.12,
  base: 0.18,
  slow: 0.24,
} as const

export const EASE_OUT = [0.23, 1, 0.32, 1] as const

export const LAYOUT_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 32,
  mass: 0.8,
}
