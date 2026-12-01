import { useEffect, useState, type ReactElement } from 'react'
import { useLocation } from 'react-router'
import { ENTER_MS, EXIT_MS, usePresence } from '@/shared/ui'

export type DetailState = 'opening' | 'open' | 'closing'

// The detail route unmounts as soon as the URL changes: the last one shown stays while it leaves, and only
// a detail that opens animates in, not one that replaces another.
export function useDetailPresence(outlet: ReactElement | null) {
  const open = outlet !== null
  const present = usePresence(open, EXIT_MS.sheet)
  const { pathname } = useLocation()
  const [shown, setShown] = useState({ pathname, outlet })
  const [wasOpen, setWasOpen] = useState(open)
  const [opening, setOpening] = useState(open)

  if (open && pathname !== shown.pathname) setShown({ pathname, outlet })
  if (open !== wasOpen) {
    setWasOpen(open)
    setOpening(open)
  }

  useEffect(() => {
    if (!opening) return
    const timer = setTimeout(() => {
      setOpening(false)
    }, ENTER_MS.sheet)
    return () => {
      clearTimeout(timer)
    }
  }, [opening])

  const state: DetailState | undefined = !present
    ? undefined
    : !open
      ? 'closing'
      : opening
        ? 'opening'
        : 'open'
  return { element: open ? outlet : present ? shown.outlet : null, state }
}
