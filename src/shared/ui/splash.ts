import { useEffect, useState } from 'react'

/** Time the splash entrance needs to play in full: the marker is the last piece to finish. */
export const SPLASH_ANIMATION_MS = 1300

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Whether a splash shown on mount still has to play its entrance. The screen behind it waits for this
 * even if its data arrives sooner; when the data takes longer, the splash simply carries on. A splash
 * that was not needed on mount (data already cached) never waits.
 */
export function useSplashAnimationPending(shownOnMount: boolean): boolean {
  const [pending, setPending] = useState(() => shownOnMount && !prefersReducedMotion())

  useEffect(() => {
    if (!pending) return
    const timer = setTimeout(() => {
      setPending(false)
    }, SPLASH_ANIMATION_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [pending])

  return pending
}
