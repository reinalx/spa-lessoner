import { useEffect, useState } from 'react'
import { REDUCED_MOTION_QUERY } from './motion'
import { useMediaQuery } from './useMediaQuery'

export function usePresence(open: boolean, exitMs: number): boolean {
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY)
  const [wasOpen, setWasOpen] = useState(open)
  const [leaving, setLeaving] = useState(false)

  if (open !== wasOpen) {
    setWasOpen(open)
    setLeaving(!open && !reduced)
  }

  useEffect(() => {
    if (!leaving) return
    const timer = setTimeout(() => {
      setLeaving(false)
    }, exitMs)
    return () => {
      clearTimeout(timer)
    }
  }, [leaving, exitMs])

  return open || leaving
}
