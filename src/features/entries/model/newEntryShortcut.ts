const EDITABLE_FIELD =
  'input, textarea, select, [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"]'
const OVERLAY = 'dialog[open], [role="menu"]'

export function isTypingInto(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(EDITABLE_FIELD) !== null
}

export function isNewEntryShortcut(event: KeyboardEvent): boolean {
  if (event.key.toLowerCase() !== 'n') return false
  if (event.ctrlKey || event.metaKey || event.altKey) return false
  if (event.repeat || event.isComposing || event.defaultPrevented) return false
  if (isTypingInto(event.target)) return false
  return document.querySelector(OVERLAY) === null
}
