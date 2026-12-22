import { useEffect, useEffectEvent } from 'react'

interface Shortcuts {
  enabled: boolean
  onPick: (index: number) => void
  onEnter: () => boolean
  onExit: () => void
}

// Buttons turn Intro into a click by themselves. The cards are radios, and once the question is
// corrected a click on them does nothing, so there Intro goes on.
function keepsEnter(target: EventTarget | null): boolean {
  if (target instanceof HTMLAnchorElement) return true
  return target instanceof HTMLButtonElement && target.getAttribute('role') !== 'radio'
}

export function usePracticeShortcuts({ enabled, onPick, onEnter, onExit }: Shortcuts): void {
  const handle = useEffectEvent((event: KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
    if (event.key === 'Escape') {
      event.preventDefault()
      onExit()
      return
    }
    if (event.key === 'Enter') {
      // There is nothing to go on from until the correction is on screen, so in the field
      // the Intro that sends the answer still submits the form.
      if (!keepsEnter(event.target) && onEnter()) event.preventDefault()
    } else if (!(event.target instanceof HTMLInputElement) && /^[1-3]$/.test(event.key)) {
      onPick(Number(event.key) - 1)
    }
  })

  useEffect(() => {
    if (!enabled) return
    window.addEventListener('keydown', handle)
    return () => {
      window.removeEventListener('keydown', handle)
    }
  }, [enabled])
}
