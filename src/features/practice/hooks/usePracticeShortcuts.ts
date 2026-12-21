import { useEffect, useEffectEvent } from 'react'

interface Shortcuts {
  enabled: boolean
  onPick: (index: number) => void
  onEnter: () => boolean
  onExit: () => void
}

function isControl(target: EventTarget | null): boolean {
  return target instanceof HTMLButtonElement || target instanceof HTMLAnchorElement
}

export function usePracticeShortcuts({ enabled, onPick, onEnter, onExit }: Shortcuts): void {
  const handle = useEffectEvent((event: KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
    if (event.key === 'Escape') {
      event.preventDefault()
      onExit()
      return
    }
    if (event.target instanceof HTMLInputElement) return
    if (event.key === 'Enter') {
      // A focused button already turns Intro into a click.
      if (!isControl(event.target) && onEnter()) event.preventDefault()
    } else if (/^[1-3]$/.test(event.key)) {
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
