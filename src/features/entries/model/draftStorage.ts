import type { EntryDraft } from './entryDraft'
import type { Attempt } from './idempotencyKey'

const STORAGE_KEY = 'lessoner.entries.unsavedDraft'

function storageKey(slot?: string): string {
  return slot ? `${STORAGE_KEY}.${slot}` : STORAGE_KEY
}
const VERSION = 1

export interface UnsavedEntry {
  draft: EntryDraft
  attempt: Attempt | null
}

function isText(value: unknown): value is string {
  return typeof value === 'string'
}

function isDraft(value: unknown): value is EntryDraft {
  const draft = value as Partial<EntryDraft> | null
  return (
    typeof draft === 'object' &&
    draft !== null &&
    isText(draft.originalText) &&
    isText(draft.correctedText) &&
    isText(draft.explanation)
  )
}

function isAttempt(value: unknown): value is Attempt {
  const attempt = value as Partial<Attempt> | null
  return (
    typeof attempt === 'object' &&
    attempt !== null &&
    isText(attempt.key) &&
    isDraft(attempt.content)
  )
}

export function loadUnsaved(slot?: string): UnsavedEntry | null {
  try {
    const stored = localStorage.getItem(storageKey(slot))
    if (stored === null) return null
    const parsed = JSON.parse(stored) as { version?: unknown; draft?: unknown; attempt?: unknown }
    if (parsed.version !== VERSION || !isDraft(parsed.draft)) return null
    return { draft: parsed.draft, attempt: isAttempt(parsed.attempt) ? parsed.attempt : null }
  } catch {
    return null
  }
}

export function storeUnsaved(unsaved: UnsavedEntry, slot?: string): void {
  try {
    localStorage.setItem(storageKey(slot), JSON.stringify({ version: VERSION, ...unsaved }))
  } catch {
    // Private mode or no space left: the draft stays in memory.
  }
}

export function clearUnsaved(slot?: string): void {
  try {
    localStorage.removeItem(storageKey(slot))
  } catch {
    // Nothing to clear if storage is not available.
  }
}
