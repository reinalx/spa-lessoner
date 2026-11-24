import type { EntryType } from '../api/entriesApi'
import type { EntryDraft } from './entryDraft'
import type { Attempt } from './idempotencyKey'

const STORAGE_KEY = 'lessoner.entries.unsavedDraft'

function storageKey(slot?: string): string {
  return slot ? `${STORAGE_KEY}.${slot}` : STORAGE_KEY
}
const VERSION = 3
const READABLE_VERSIONS: readonly unknown[] = [1, 2, VERSION]

export interface UnsavedEntry {
  draft: EntryDraft
  attempt: Attempt | null
}

function isText(value: unknown): value is string {
  return typeof value === 'string'
}

function isType(value: unknown): value is EntryType {
  return value === 'ERROR' || value === 'IMPROVEMENT'
}

function isTagIds(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isText)
}

// A draft saved before the tags existed has no tagIds, one saved before the class (version 1) has no
// classSessionId, and one saved before the type (versions 1 and 2) has no type: they read as an error
// without tags and without class.
function readDraft(value: unknown): EntryDraft | null {
  const draft = value as Partial<Record<keyof EntryDraft, unknown>> | null
  if (typeof draft !== 'object' || draft === null) return null
  const {
    type = 'ERROR',
    originalText,
    correctedText,
    explanation,
    tagIds = [],
    classSessionId = null,
  } = draft
  if (!isText(originalText) || !isText(correctedText) || !isText(explanation)) return null
  if (!isType(type) || !isTagIds(tagIds) || (classSessionId !== null && !isText(classSessionId)))
    return null
  return { type, originalText, correctedText, explanation, tagIds, classSessionId }
}

function readAttempt(value: unknown): Attempt | null {
  const attempt = value as Partial<Record<keyof Attempt, unknown>> | null
  if (typeof attempt !== 'object' || attempt === null || !isText(attempt.key)) return null
  const content = readDraft(attempt.content)
  return content && { key: attempt.key, content }
}

export function loadUnsaved(slot?: string): UnsavedEntry | null {
  try {
    const stored = localStorage.getItem(storageKey(slot))
    if (stored === null) return null
    const parsed = JSON.parse(stored) as { version?: unknown; draft?: unknown; attempt?: unknown }
    const draft = READABLE_VERSIONS.includes(parsed.version) ? readDraft(parsed.draft) : null
    return draft && { draft, attempt: readAttempt(parsed.attempt) }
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
