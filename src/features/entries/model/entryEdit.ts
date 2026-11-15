import type { EditEntryRequest, Entry } from '../api/entriesApi'
import type { EntryDraft, EntryField } from './entryDraft'

export function draftFromEntry(entry: Entry): EntryDraft {
  return {
    originalText: entry.originalText,
    correctedText: entry.correctedText,
    explanation: entry.explanation ?? '',
  }
}

export function toEditRequest(entry: Entry, draft: EntryDraft): EditEntryRequest | null {
  const current = draftFromEntry(entry)
  const request: EditEntryRequest = {}
  const originalText = draft.originalText.trim()
  const correctedText = draft.correctedText.trim()
  const explanation = draft.explanation.trim()
  if (originalText !== current.originalText) request.originalText = originalText
  if (correctedText !== current.correctedText) request.correctedText = correctedText
  if (explanation !== current.explanation.trim()) request.explanation = explanation
  return Object.keys(request).length > 0 ? request : null
}

export function missingToComplete(draft: EntryDraft): EntryField[] {
  return draft.explanation.trim() === '' ? ['explanation'] : []
}
