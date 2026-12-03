import type { EditEntryRequest, Entry } from '../api/entriesApi'
import { sameTagIds, singleLine, type EntryDraft } from './entryDraft'

export function draftFromEntry(entry: Entry): EntryDraft {
  return {
    type: entry.type,
    originalText: entry.originalText,
    correctedText: entry.correctedText,
    explanation: entry.explanation ?? '',
    tagIds: entry.tags.map(({ id }) => id),
    classSessionId: entry.classSessionId,
  }
}

export function toEditRequest(entry: Entry, draft: EntryDraft): EditEntryRequest | null {
  const current = draftFromEntry(entry)
  const request: EditEntryRequest = {}
  const originalText = singleLine(draft.originalText).trim()
  const correctedText = singleLine(draft.correctedText).trim()
  const explanation = draft.explanation.trim()
  if (draft.type !== current.type) request.type = draft.type
  if (originalText !== current.originalText) request.originalText = originalText
  if (correctedText !== current.correctedText) request.correctedText = correctedText
  if (explanation !== current.explanation.trim()) request.explanation = explanation
  if (!sameTagIds(draft.tagIds, current.tagIds)) request.tagIds = draft.tagIds
  if (draft.classSessionId !== current.classSessionId) {
    request.classSession = { id: draft.classSessionId }
  }
  return Object.keys(request).length > 0 ? request : null
}

export type MissingPart = 'explanation' | 'tags'

export function missingToComplete(draft: EntryDraft): MissingPart[] {
  const missing: MissingPart[] = []
  if (draft.explanation.trim() === '') missing.push('explanation')
  if (draft.tagIds.length === 0) missing.push('tags')
  return missing
}

const PENDING_NOTICES: Record<string, string> = {
  explanation: 'Pendiente: falta la explicación',
  tags: 'Pendiente: faltan las etiquetas',
  'explanation,tags': 'Pendiente: falta la explicación y las etiquetas',
}

export function pendingNotice(missing: readonly MissingPart[]): string | null {
  return PENDING_NOTICES[missing.join(',')] ?? null
}
