export { default as motion } from './motion.module.css'

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

export const ENTER_MS = { sheet: 300 } as const

// Exit durations that JavaScript waits for; they mirror the --motion-* tokens in tokens.css.
export const EXIT_MS = {
  popover: 120,
  dialog: 150,
  panel: 150,
  sheet: 200,
  collapse: 200,
} as const

export function prefersReducedMotion(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}
