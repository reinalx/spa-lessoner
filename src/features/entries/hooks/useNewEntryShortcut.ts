import { useEffect } from 'react'
import { isNewEntryShortcut } from '../model/newEntryShortcut'

export function useNewEntryShortcut(onOpen: () => void) {
  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if (!isNewEntryShortcut(event)) return
      event.preventDefault()
      onOpen()
    }
    document.addEventListener('keydown', listener)
    return () => {
      document.removeEventListener('keydown', listener)
    }
  }, [onOpen])
}
