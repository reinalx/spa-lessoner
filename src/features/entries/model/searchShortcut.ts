import { isTypingInto } from './newEntryShortcut'

const OVERLAY = 'dialog[open], [role="menu"], [role="dialog"]'

export function isSearchShortcut(event: KeyboardEvent): boolean {
  if (event.key !== '/') return false
  if (event.ctrlKey || event.metaKey || event.altKey) return false
  if (event.repeat || event.isComposing || event.defaultPrevented) return false
  if (isTypingInto(event.target)) return false
  return document.querySelector(OVERLAY) === null
}
