import type { KeyboardEvent } from 'react'
import { isTypingInto } from './newEntryShortcut'

export function isDeleteShortcut(event: KeyboardEvent): boolean {
  if (event.key !== 'Delete') return false
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return false
  if (event.repeat || event.nativeEvent.isComposing || event.defaultPrevented) return false
  if (isTypingInto(event.target)) return false
  return document.querySelector('dialog[open]') === null
}
