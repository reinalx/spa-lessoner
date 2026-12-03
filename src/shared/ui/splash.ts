import { useEffect, useState } from 'react'

export const SPLASH_DELAY_MS = 300
export const SPLASH_MIN_VISIBLE_MS = 600
export const SPLASH_INDICATOR_MS = 1300

/**
 * Whether the splash covers a wait: only once it has lasted SPLASH_DELAY_MS, so a quick wait shows nothing,
 * and then for at least SPLASH_MIN_VISIBLE_MS, so it never flickers.
 */
export function useSplashVisible(waiting: boolean): boolean {
  const [shown, setShown] = useState(false)
  const [minimumElapsed, setMinimumElapsed] = useState(false)

  useEffect(() => {
    if (!waiting || shown) return
    const timer = setTimeout(() => {
      setShown(true)
    }, SPLASH_DELAY_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [waiting, shown])

  useEffect(() => {
    if (!shown) return
    const timer = setTimeout(() => {
      setMinimumElapsed(true)
    }, SPLASH_MIN_VISIBLE_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [shown])

  return shown && (waiting || !minimumElapsed)
}
