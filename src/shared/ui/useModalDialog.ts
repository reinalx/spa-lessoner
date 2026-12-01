import { useEffect, useState, type RefObject } from 'react'
import { REDUCED_MOTION_QUERY } from './motion'
import { useMediaQuery } from './useMediaQuery'

const EXIT_MARGIN_MS = 50

// Keeps the dialog open while its exit transition runs: waiting for transitionend (with a cap) also works
// where `transition-behavior: allow-discrete` does not.
export function useModalDialog(
  ref: RefObject<HTMLDialogElement | null>,
  open: boolean,
  exitMs: number,
): boolean {
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY)
  const [wasOpen, setWasOpen] = useState(open)
  const [closing, setClosing] = useState(false)

  if (open !== wasOpen) {
    setWasOpen(open)
    setClosing(!open && !reduced)
  }

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && !closing && dialog.open) dialog.close()
  }, [ref, open, closing])

  useEffect(() => {
    const dialog = ref.current
    if (!closing || !dialog) return
    const finish = (event?: Event) => {
      if (!event || event.target === dialog) setClosing(false)
    }
    const timer = setTimeout(finish, exitMs + EXIT_MARGIN_MS)
    dialog.addEventListener('transitionend', finish)
    return () => {
      clearTimeout(timer)
      dialog.removeEventListener('transitionend', finish)
    }
  }, [ref, closing, exitMs])

  return closing
}
