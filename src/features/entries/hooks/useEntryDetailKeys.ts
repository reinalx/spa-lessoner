import { useEffect, useRef } from 'react'

interface EntryDetailKeys {
  enabled?: boolean
  desktop: boolean
  onEscape?: () => void
  onSave?: () => void
  onEdit?: () => void
  onPrevious?: () => void
  onNext?: () => void
}

const TEXT_CONTROLS = 'input, textarea, select, [contenteditable="true"]'
const ABOVE_THE_DETAIL = '[role="menu"], dialog[open]:not([data-entry-detail])'

export function useEntryDetailKeys(keys: EntryDetailKeys) {
  const latest = useRef(keys)

  useEffect(() => {
    latest.current = keys
  })

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const {
        enabled = true,
        desktop,
        onEscape,
        onSave,
        onEdit,
        onPrevious,
        onNext,
      } = latest.current
      if (!enabled || event.defaultPrevented || event.isComposing) return
      if (document.querySelector(ABOVE_THE_DETAIL)) return

      const run = (action?: () => void) => {
        if (!action) return
        event.preventDefault()
        action()
      }

      if (event.key === 'Escape') {
        run(onEscape)
        return
      }
      if (event.key === 'Enter' && event.ctrlKey) {
        run(onSave)
        return
      }

      const modified = event.ctrlKey || event.metaKey || event.altKey
      if (
        !desktop ||
        modified ||
        (event.target instanceof Element && event.target.closest(TEXT_CONTROLS))
      )
        return
      if (event.key === 'e' || event.key === 'E') run(onEdit)
      else if (event.key === 'ArrowLeft') run(onPrevious)
      else if (event.key === 'ArrowRight') run(onNext)
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])
}
